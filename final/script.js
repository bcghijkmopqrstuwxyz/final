
let currentUser = null, cart = [], total = 0, quantities = {};
let menuItems = JSON.parse(localStorage.getItem('menuItems') || '[]');

window.onload = function() {
  renderMenu();
  document.getElementById('authModal').style.display = 'flex';
  document.getElementById('cartNav').style.display = 'inline';
};

function showSection(id){
  document.querySelectorAll('section').forEach(s => s.classList.remove('active'));
  document.getElementById(id).classList.add('active');
  if(id === 'history') displayHistory();
}

function showSignIn(){ 
  document.getElementById('signupBox').style.display = 'none'; 
  document.getElementById('signinBox').style.display = 'block'; 
}
function showSignUp(){ 
document.getElementById('signupBox').style.display = 'block'; 
document.getElementById('signinBox').style.display = 'none'; 
}

function signUp(){
  let user = document.getElementById('newUser').value.trim();
  let email = document.getElementById('newEmail').value.trim();
  let pass = document.getElementById('newPass').value;
  if(!user || !email || !pass){ alert("Fill all fields"); return; }
  if(pass.length < 6){ alert("Password must be 6+ characters"); return; }
  if(!email.endsWith("@gmail.com")){ alert("Email must be @gmail.com"); return; }
  let users = JSON.parse(localStorage.getItem('users') || '{}');
  if(users[user]){ alert("Username already exists"); return; }
  users[user] = {email, password: pass, orders: []};
  localStorage.setItem('users', JSON.stringify(users));
  alert("Account created! Sign in now."); showSignIn();
}

function signIn() {
  let user = document.getElementById('username').value.trim();
  let pass = document.getElementById('password').value;
  let users = JSON.parse(localStorage.getItem('users') || '{}');

  
 
  if(users[user] && users[user].password === pass){
    currentUser = user;
    alert("Welcome, "+user);
    document.getElementById('authModal').style.display = 'none';
    document.getElementById('logoutBtn').style.display = 'inline';
    renderMenu(); displayHistory();
    
  } else { alert("Invalid credentials"); }
}

function signOut(){
  alert("Signed out");
  currentUser = null;
  document.getElementById('logoutBtn').style.display = 'none';
  document.getElementById('authModal').style.display = 'flex';
  
  document.getElementById('cartNav').style.display = 'inline';
  cart = []; total = 0; quantities = {};
  updateCart();
}
function renderMenu(){
  let menuDiv = document.getElementById('menuItems'); 
  menuDiv.innerHTML = '';

  menuItems.forEach(item => {
    let qty = quantities[item.name] || 1;
    let itemDiv = document.createElement('div'); 
    itemDiv.className='item';

    itemDiv.innerHTML = `
      <img src="${item.img}" alt="${item.name}">
      <h3>${item.name}</h3>
      <p>₱${item.price}</p>
      <div class="quantity-controls">
        <button onclick="decreaseQty('${item.name}')">-</button>
        <span id="qty-${item.name}">${qty}</span>
        <button onclick="increaseQty('${item.name}')">+</button>
      </div>
      <button onclick="order('${item.name}',${item.price})">Order Now</button>
    `;
    menuDiv.appendChild(itemDiv);
  });
}


function increaseQty(name){ quantities[name]=(quantities[name]||1)+1; document.getElementById('qty-'+name).textContent=quantities[name]; }
function decreaseQty(name){ quantities[name]=Math.max(1,(quantities[name]||1)-1); document.getElementById('qty-'+name).textContent=quantities[name]; }

function order(name, price){
  if(!currentUser){ alert("Sign in first"); return; }
  let qty = quantities[name] || 1;
  cart.push({name, price, qty});
  total += price * qty;
  updateCart();
}

function removeCartItem(index){
   total -= cart[index].price*cart[index].qty; cart.splice(index,1); updateCart();
}

function updateCart(){
  const cartList = document.getElementById('cartList'); 
  cartList.innerHTML='';
  cart.forEach((item,i)=>{
    let li=document.createElement('li'); 
    li.className='cart-item';
    li.innerHTML=`${item.name} x${item.qty} - ₱${item.price*item.qty} <button onclick="removeCartItem(${i})">X</button>`;
    cartList.appendChild(li);
  });
  document.getElementById('cartTotal').textContent=total;
}

function checkout(){
  if(!currentUser){ alert("Sign in"); return; }
  if(cart.length===0){ alert("Cart empty"); return; }
  let users=JSON.parse(localStorage.getItem('users'));
  users[currentUser].orders.push({items:[...cart], total, date:new Date().toLocaleString()});
  localStorage.setItem('users',JSON.stringify(users));
  alert("Order saved!"); cart=[]; total=0; updateCart(); displayHistory();
}


function displayHistory(){
  let historyDiv = document.getElementById('orderHistory');
  historyDiv.innerHTML = '';

  let users = JSON.parse(localStorage.getItem('users') || '{}');
  let orders = users[currentUser]?.orders || [];

  if(orders.length === 0){
    historyDiv.textContent = 'No orders yet.';
    return;
  }

  let table = document.createElement('table');
  table.innerHTML = '<tr><th>Items</th><th>Total</th><th>Date</th></tr>';

  orders.forEach(order => {
    let itemsList = order.items
      .map(it => `${it.name} x${it.qty} (₱${it.price})`)
      .join(', ');

    let row = table.insertRow();
    row.insertCell(0).textContent = itemsList;
    row.insertCell(1).textContent = '₱' + order.total;
    row.insertCell(2).textContent = order.date;
  });

  historyDiv.appendChild(table);
}

function togglePassword(id){
  let input=document.getElementById(id);
  input.type = (input.type==='password')?'text':'password';
}

function filterMenu(category) {
    let items = document.querySelectorAll("#staticMenu .item");
    let buttons = document.querySelectorAll(".filter-btn");

    buttons.forEach(btn => btn.classList.remove("active"));
    event.target.classList.add("active");

    items.forEach(item => {
        if (category === "all" || item.dataset.category.includes(category)) {
            item.style.display = "block";
        } else {
            item.style.display = "none";
        }
    });
   
    function filterMenu(category) {
    var items = document.querySelectorAll('.item');
    items.forEach(item => {
        if(category === 'all' || item.dataset.category === category) {
            item.style.display = 'block';
        } else {
            item.style.display = 'none';
        }
    });
}




function searchMenu() {
    let query = document.getElementById("searchInput").value.toLowerCase();
    let items = document.querySelectorAll("#staticMenu .item");

    items.forEach(item => {
        let name = item.querySelector("h3").innerText.toLowerCase();
        item.style.display = name.includes(query) ? "block" : "none";
    });
}


