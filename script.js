const $ = id => document.getElementById(id);

function load(key, fallback) {
  try { return JSON.parse(localStorage.getItem(key)) ?? fallback; }
  catch (e) { return fallback; }
}
let list = load('txns', []);
let budget = load('budget', 0);

const total = type =>
  list.filter(t => t.type === type).reduce((s, t) => s + t.amount, 0);

function item(text, button) {
  const li = document.createElement('li');
  li.textContent = text;
  if (button) li.appendChild(button);
  return li;
}

function render() {
  const inc = total('income'), exp = total('expense');
  $('income').textContent = '₹' + inc;
  $('expense').textContent = '₹' + exp;
  $('balance').textContent = '₹' + (inc - exp);

  const over = budget > 0 && exp > budget;
  $('status').className = over ? 'over' : '';
  $('status').textContent = !budget ? 'No budget set'
    : over ? `Warning! Budget ₹${budget} exceeded by ₹${exp - budget}`
    : `Budget ₹${budget}, remaining ₹${budget - exp}`;

  $('list').innerHTML = '';
  const sums = {};
  list.forEach((t, i) => {
    const del = document.createElement('button');
    del.textContent = 'Delete';
    del.onclick = () => { list.splice(i, 1); save(); };
    $('list').appendChild(item(`${t.desc} (${t.category}) - ${t.type}: ₹${t.amount}`, del));
    if (t.type === 'expense') sums[t.category] = (sums[t.category] || 0) + t.amount;
  });

  $('summary').innerHTML = '';
  for (const c in sums) $('summary').appendChild(item(`${c}: ₹${sums[c]}`));
}

function save() {
  localStorage.setItem('txns', JSON.stringify(list));
  localStorage.setItem('budget', JSON.stringify(budget));
  render();
}

$('setBtn').onclick = () => {
  const value = Number($('limit').value);
  if (!(value > 0)) return alert('Enter a valid budget');
  budget = value;
  save();
};

$('form').onsubmit = e => {
  e.preventDefault();
  const desc = $('desc').value.trim();
  const amount = Number($('amount').value);
  if (!desc || !(amount > 0)) return alert('Enter a description and a valid amount');
  list.push({ desc, amount, type: $('type').value, category: $('category').value });
  save();
  $('form').reset();
};

render();