import { prisma } from '@/lib/prisma';
import { sanitizePlainText } from '@/lib/slug';
import { dispatchLeadTelegramNotifications, telegramApi } from '@/lib/telegram';

type ShelfItem = {
  n: string;
  full: string;
  v: string;
  p: number;
  productId: string;
  variantId: string;
};

type ShelfState = { i: number; q: number; s: string };

const pendingPhones = new Map<string, { index: number; qty: number; phone?: boolean }>();

export function isWaitingForPhone(chatId: string) {
  return pendingPhones.get(chatId)?.phone === true;
}

const WIDGET_HTML = `<style>
body{margin:0;font-family:system-ui,sans-serif;color:var(--tg-theme-text-color);font-size:var(--tg-text-font-size)}
.row{display:flex;justify-content:space-between;gap:8px;padding:8px 0;border-bottom:1px solid var(--tg-theme-section-separator-color)}
.on{background:var(--tg-theme-secondary-bg-color)}
button{border:0;border-radius:var(--tg-button-radius);background:var(--tg-theme-button-color);color:var(--tg-theme-button-text-color);padding:8px 12px;font-weight:700}
.ghost{background:transparent;color:var(--tg-theme-accent-text-color)}
.meta{color:var(--tg-theme-hint-color);font-size:13px}
.bar{display:flex;gap:8px;align-items:center;margin-top:10px}
</style>
<div id="a"></div>
<script>
var W=TelegramWidget;
function parse(s){try{return JSON.parse(s)}catch(e){return null}}
function draw(){
  var pub=parse(W.publicData)||{items:[]};
  var chat=parse(W.chatData)||{i:0,q:1,s:""};
  var root=document.getElementById("a");
  root.textContent="";
  var items=pub.items||[];
  for(var idx=0;idx<items.length;idx++){
    (function(i){
      var it=items[i];
      var row=document.createElement("div");
      row.className="row"+(i===chat.i?" on":"");
      var left=document.createElement("div");
      var name=document.createElement("div");
      name.textContent=it.n;
      var meta=document.createElement("div");
      meta.className="meta";
      meta.textContent=it.v+" · "+it.p+" сомони";
      left.appendChild(name);
      left.appendChild(meta);
      row.appendChild(left);
      row.addEventListener("click",function(){W.request("p:"+i).catch(function(){})});
      root.appendChild(row);
    })(idx);
  }
  var bar=document.createElement("div");
  bar.className="bar";
  function btn(label,data,ghost){
    var b=document.createElement("button");
    b.type="button";
    b.textContent=label;
    if(ghost)b.className="ghost";
    b.addEventListener("click",function(){W.request(data).catch(function(){})});
    return b;
  }
  bar.appendChild(btn("−","m",true));
  var q=document.createElement("span");
  q.textContent=chat.q+" шт.";
  bar.appendChild(q);
  bar.appendChild(btn("+","u",true));
  bar.appendChild(btn("В заявку","ok",false));
  root.appendChild(bar);
  if(chat.s){
    var note=document.createElement("p");
    note.className="meta";
    note.textContent=chat.s;
    root.appendChild(note);
  }
  if(typeof W.ready==="function")W.ready();
}
W.onEvent("publicDataChanged",draw);
W.onEvent("chatDataChanged",draw);
draw();
</script>`;

function clip(text: string, max: number) {
  const chars = Array.from(text);
  return chars.length <= max ? text : chars.slice(0, max - 1).join('') + '…';
}

export async function loadShelf(): Promise<ShelfItem[]> {
  const products = await prisma.product.findMany({
    where: { isPublished: true, inStock: true },
    orderBy: [{ inStock: 'desc' }, { createdAt: 'asc' }],
    take: 8,
    include: {
      variants: { where: { inStock: true }, orderBy: { sortOrder: 'asc' }, take: 1 },
    },
  });

  const items: ShelfItem[] = [];
  for (const product of products) {
    const variant = product.variants[0];
    if (!variant) continue;
    items.push({
      n: clip(product.name, 28),
      full: product.name,
      v: clip(variant.volumeLabel, 16),
      p: Math.round(Number(variant.price)),
      productId: product.id,
      variantId: variant.id,
    });
    if (items.length === 5) break;
  }
  return items;
}

function publicPayload(items: ShelfItem[]) {
  const view = items.map((item) => ({ n: item.n, v: item.v, p: item.p }));
  let text = JSON.stringify({ items: view });
  while (Buffer.byteLength(text) > 1000 && view.length > 1) {
    view.pop();
    text = JSON.stringify({ items: view });
  }
  return text;
}

function chatPayload(state: ShelfState) {
  return JSON.stringify(state);
}

export async function sendShelfKeyboard(
  chatId: string,
  text = 'Выберите позицию на складе:'
) {
  const items = await loadShelf();
  if (items.length === 0) {
    await telegramApi('sendMessage', {
      chat_id: chatId,
      text: 'Сейчас на складе нет позиций в наличии.',
    });
    return;
  }
  await telegramApi('sendMessage', {
    chat_id: chatId,
    text,
    reply_markup: productKeyboard(items),
  });
}

type CallbackQuery = {
  id: string;
  data?: string;
  from?: { first_name?: string; last_name?: string; username?: string };
  message?: { message_id?: number; chat?: { id?: number } };
};

function productKeyboard(items: ShelfItem[]) {
  return {
    inline_keyboard: items.map((entry, entryIndex) => [
      {
        text: `${entry.n} · ${entry.v} · ${entry.p}`,
        callback_data: `p:${entryIndex}`,
      },
    ]),
  };
}

export async function handleShelfCallback(query: CallbackQuery) {
  const chatId = query.message?.chat?.id;
  const messageId = query.message?.message_id;
  const data = (query.data || '').slice(0, 64);
  if (!chatId || !messageId) {
    await telegramApi('answerCallbackQuery', { callback_query_id: query.id });
    return;
  }

  const items = await loadShelf();
  const key = String(chatId);
  const current = pendingPhones.get(key) || { index: 0, qty: 1 };
  let index = current.index;
  let qty = current.qty;

  if (data.startsWith('p:')) {
    const next = Number(data.slice(2));
    if (Number.isInteger(next) && next >= 0 && next < items.length) index = next;
    qty = 1;
  } else if (data === 'u') {
    qty = Math.min(99, qty + 1);
  } else if (data === 'm') {
    qty = Math.max(1, qty - 1);
  }

  const item = items[index];

  if (data === 'back') {
    pendingPhones.set(key, { index, qty, phone: false });
    await telegramApi('answerCallbackQuery', { callback_query_id: query.id });
    await telegramApi('editMessageText', {
      chat_id: chatId,
      message_id: messageId,
      text: 'Выберите позицию на складе:',
      reply_markup: productKeyboard(items),
    });
    return;
  }

  if (data === 'ok' && item) {
    pendingPhones.set(key, { index, qty, phone: true });
    await telegramApi('answerCallbackQuery', {
      callback_query_id: query.id,
      text: 'Напишите телефон следующим сообщением',
    });
    await telegramApi('sendMessage', {
      chat_id: chatId,
      text: `Позиция: ${item.full}, ${item.v}, ${qty} шт. Напишите номер телефона, например +992 918 61 35 00.`,
    });
    return;
  }

  pendingPhones.set(key, { index, qty, phone: false });
  await telegramApi('answerCallbackQuery', { callback_query_id: query.id });
  if (!item || data === 'x') return;

  await telegramApi('editMessageText', {
    chat_id: chatId,
    message_id: messageId,
    text: `${item.full}\n${item.v} · ${item.p} сомони · ${qty} шт.`,
    reply_markup: {
      inline_keyboard: [
        [
          { text: '−', callback_data: 'm' },
          { text: `${qty} шт.`, callback_data: 'x' },
          { text: '+', callback_data: 'u' },
        ],
        [{ text: 'В заявку', callback_data: 'ok' }],
        [{ text: 'Другая позиция', callback_data: 'back' }],
      ],
    },
  });
}

export async function sendShelfWidget(chatId: string) {
  const items = await loadShelf();
  if (items.length === 0) return;
  const state: ShelfState = { i: 0, q: 1, s: 'Выберите позицию и нажмите «В заявку»' };
  const sent = await telegramApi('sendWidget', {
    chat_id: chatId,
    html: WIDGET_HTML,
    allow_queries: true,
    width: 0,
    height: 0,
    public_data: publicPayload(items),
    chat_data: chatPayload(state),
    caption: 'Склад Primary Oil в Душанбе. Выберите позицию прямо в чате.',
  });
  if (!sent.ok) console.error('Виджет не отправлен:', sent.description);
}

type WidgetQuery = {
  id: string;
  data?: string;
  chat?: { id?: number };
  message_id?: number;
  from?: { first_name?: string; last_name?: string; username?: string };
};

export async function handleWidgetQuery(query: WidgetQuery) {
  const data = (query.data || '').slice(0, 64);
  const chatId = query.chat?.id;
  const messageId = query.message_id;

  if (!chatId || !messageId) {
    await telegramApi('answerWidgetQuery', {
      widget_query_id: query.id,
      data: 'Виджет заявок работает в личном чате с ботом.',
    });
    return;
  }

  const items = await loadShelf();
  const key = String(chatId);
  const current = pendingPhones.get(key) || { index: 0, qty: 1 };
  let index = current.index;
  let qty = current.qty;
  let status = 'Выберите позицию и нажмите «В заявку»';
  let answer = 'ok';

  if (data.startsWith('p:')) {
    const next = Number(data.slice(2));
    if (Number.isInteger(next) && next >= 0 && next < items.length) index = next;
  } else if (data === 'u') {
    qty = Math.min(99, qty + 1);
  } else if (data === 'm') {
    qty = Math.max(1, qty - 1);
  } else if (data === 'ok') {
    if (items.length === 0) {
      answer = 'Сейчас нет позиций в наличии';
      status = answer;
    } else {
      status = 'Напишите телефон следующим сообщением';
      answer = status;
    }
  } else {
    answer = 'Неизвестное действие';
  }

  pendingPhones.set(key, { index, qty, phone: data === 'ok' && items.length > 0 });

  await telegramApi('answerWidgetQuery', { widget_query_id: query.id, data: answer });

  const edited = await telegramApi('editMessageWidgetData', {
    chat_id: chatId,
    message_id: messageId,
    public_data: publicPayload(items),
    chat_data: chatPayload({ i: index, q: qty, s: status }),
  });
  if (!edited.ok && edited.description && !/not modified/i.test(edited.description)) {
    console.error('Виджет не обновился:', edited.description);
  }

  if (data === 'ok' && items.length > 0) {
    await telegramApi('sendMessage', {
      chat_id: chatId,
      text: 'Напишите номер телефона для связи одним сообщением, например +992 918 61 35 00.',
    });
  }
}

export async function takePhoneForLead(
  chatId: string,
  text: string,
  person?: { first_name?: string; last_name?: string; username?: string }
): Promise<boolean> {
  const pending = pendingPhones.get(chatId);
  if (!pending?.phone) return false;
  const digits = text.replace(/\D/g, '');
  if (digits.length < 6 || text.length > 30) return false;

  const items = await loadShelf();
  const item = items[pending.index] || items[0];
  const name =
    sanitizePlainText(
      [person?.first_name, person?.last_name].filter(Boolean).join(' ') ||
        (person?.username ? `@${person.username}` : 'Клиент Telegram')
    ) || 'Клиент Telegram';

  const lead = await prisma.lead.create({
    data: {
      name,
      phone: sanitizePlainText(text),
      comment: 'Заявка из Telegram',
      status: 'NEW',
      isViewed: false,
      sourceIp: 'telegram',
      items: item
        ? {
            create: {
              productId: item.productId,
              variantId: item.variantId,
              productName: item.full,
              variantLabel: item.v,
              quantity: pending.qty,
              unitPrice: item.p,
            },
          }
        : undefined,
    },
  });

  pendingPhones.delete(chatId);
  await dispatchLeadTelegramNotifications(lead.id);
  await telegramApi('sendMessage', {
    chat_id: chatId,
    text: 'Заявка принята. Менеджер Primary Oil свяжется с вами по этому номеру.',
  });
  return true;
}
