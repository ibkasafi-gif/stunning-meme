const BIN_ID = "68f62981ae596e708f1f0a9c";
const API_KEY = "$2a$10$.xFWk6CMEQ3TfojwOgm1ve1fmctbC4n7UFLKP20/GnsgXqP08HFD.";
const BASE_URL = `https://api.jsonbin.io/v3/b/${BIN_ID}`;

const ordersUl = document.getElementById('orders-ul');
const addBtn = document.getElementById('add-btn');
const inputs = document.querySelectorAll("#add-order input");

async function loadOrders() {
  const res = await fetch(BASE_URL, {
    headers: { "X-Master-Key": API_KEY }
  });
  const data = await res.json();
  const orders = data.record.orders || [];
  renderOrders(orders);
}

async function addOrder(title, price, desc, telegram) {
  const res = await fetch(BASE_URL, { headers: { "X-Master-Key": API_KEY }});
  const data = await res.json();
  const orders = data.record.orders || [];

  const telegramNick = telegram.replace(/^@/, '');
  orders.push({ title, price, desc, telegram: telegramNick });

  await fetch(BASE_URL, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      "X-Master-Key": API_KEY
    },
    body: JSON.stringify({ orders })
  });

  loadOrders();
}

function renderOrders(orders) {
  ordersUl.innerHTML = "";
  if (orders.length === 0) {
    ordersUl.innerHTML = '<p style="text-align:center; color:#777;">Список заказов пуст</p>';
    return;
  }

  orders.forEach(order => {
    const li = document.createElement("li");
    li.innerHTML = `
      <div class="card-header">
        <span>${order.title}</span>
        <span>${order.price}₽</span>
      </div>
      <div class="card-body">
        <p>${order.desc}</p>
        <button onclick="window.open('https://t.me/${order.telegram}', '_blank')">Связаться в Telegram</button>
      </div>
    `;
    li.querySelector('.card-header').addEventListener('click', () => {
      li.classList.toggle('active');
    });
    ordersUl.appendChild(li);
  });
}

addBtn.addEventListener("click", () => {
  const title = document.getElementById('order-title').value.trim();
  const price = document.getElementById('order-price').value.trim();
  const desc = document.getElementById('order-desc').value.trim();
  const telegram = document.getElementById('order-telegram').value.trim();

  if (!title || !price || !desc || !telegram) {
    alert('Заполните все поля!');
    return;
  }

  addOrder(title, price, desc, telegram);

  // Очистка и фокус
  inputs.forEach(i => i.value = '');
  inputs[0].focus();
});

// Enter чтобы переходить на следующую строку
inputs.forEach((input, i) => {
  input.addEventListener("keydown", e => {
    if (e.key === "Enter") {
      e.preventDefault();
      if (inputs[i+1]) inputs[i+1].focus();
      else addBtn.click();
    }
  });
});

loadOrders();
