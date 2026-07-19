// BillBuddy JavaScript - Complete Application Logic

// --- CONSTANTS ---
const MEMBER_COLORS = [
  '#10b981', '#06b6d4', '#8b5cf6', '#f59e0b',
  '#ef4444', '#ec4899', '#14b8a6', '#f97316',
  '#6366f1', '#84cc16', '#e879f9', '#22d3ee'
];

const CATEGORIES = {
  food: { emoji: '🍕', label: 'Food', color: '#f59e0b' },
  transport: { emoji: '🚕', label: 'Transport', color: '#3b82f6' },
  accommodation: { emoji: '🏨', label: 'Accommodation', color: '#8b5cf6' },
  shopping: { emoji: '🛍️', label: 'Shopping', color: '#ec4899' },
  entertainment: { emoji: '🎬', label: 'Entertainment', color: '#ef4444' },
  health: { emoji: '💊', label: 'Health', color: '#10b981' },
  utilities: { emoji: '📱', label: 'Utilities', color: '#06b6d4' },
  other: { emoji: '🎯', label: 'Other', color: '#64748b' }
};

// --- STATE MANAGEMENT ---
let state = {
  groups: [],
  activeGroupId: null,
  activeScreen: 'welcome'
};

function loadState() {
  const savedState = localStorage.getItem('billbuddy_data');
  if (savedState) {
    try {
      state = JSON.parse(savedState);
    } catch (e) {
      console.error("Failed to parse state from localStorage", e);
    }
  }
}

function saveState() {
  localStorage.setItem('billbuddy_data', JSON.stringify(state));
}

function getState() {
  return state;
}

// --- UTILITIES ---
function formatCurrency(amount) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 2
  }).format(amount);
}

function getRelativeTime(dateStr) {
  const date = new Date(dateStr);
  const now = new Date();
  const diffInSeconds = Math.floor((now - date) / 1000);

  if (diffInSeconds < 60) return 'Just now';
  
  const diffInMinutes = Math.floor(diffInSeconds / 60);
  if (diffInMinutes < 60) return `${diffInMinutes} min ago`;
  
  const diffInHours = Math.floor(diffInMinutes / 60);
  if (diffInHours < 24) return `${diffInHours} hours ago`;
  
  const diffInDays = Math.floor(diffInHours / 24);
  if (diffInDays === 1) return 'Yesterday';
  if (diffInDays < 7) return `${diffInDays} days ago`;
  
  const options = { month: 'short', day: 'numeric' };
  if (date.getFullYear() !== now.getFullYear()) {
    options.year = 'numeric';
  }
  return date.toLocaleDateString('en-IN', options);
}

function getInitials(name) {
  if (!name) return '?';
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].substring(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

function generateId(prefix) {
  return prefix + '_' + Date.now() + Math.floor(Math.random() * 1000);
}

function animateValue(element, start, end, duration) {
  if (!element) return;
  let startTimestamp = null;
  const step = (timestamp) => {
    if (!startTimestamp) startTimestamp = timestamp;
    const progress = Math.min((timestamp - startTimestamp) / duration, 1);
    
    const easeOutQuart = 1 - Math.pow(1 - progress, 4);
    const currentVal = Math.floor(easeOutQuart * (end - start) + start);
    
    if (element.id.includes('stat-group-count')) {
      element.textContent = currentVal;
    } else {
      element.textContent = formatCurrency(currentVal);
    }
    
    if (progress < 1) {
      window.requestAnimationFrame(step);
    } else {
      if (element.id.includes('stat-group-count')) {
        element.textContent = end;
      } else {
        element.textContent = formatCurrency(end);
      }
    }
  };
  window.requestAnimationFrame(step);
}

function showToast(message, type = 'success') {
  const container = document.getElementById('toast-container');
  if (!container) return;
  
  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;
  toast.textContent = message;
  
  container.appendChild(toast);
  
  // Trigger reflow for animation
  toast.offsetHeight;
  toast.style.opacity = '1';
  toast.style.transform = 'translateY(0)';
  
  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transform = 'translateY(100%)';
    setTimeout(() => {
      toast.remove();
    }, 300);
  }, 3000);
}

// --- CONFETTI ---
function fireConfetti() {
  const canvas = document.getElementById('confetti-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
  canvas.style.display = 'block';
  canvas.style.position = 'fixed';
  canvas.style.top = '0';
  canvas.style.left = '0';
  canvas.style.pointerEvents = 'none';
  canvas.style.zIndex = '9999';
  
  const particles = [];
  const particleCount = 150;
  
  for (let i = 0; i < particleCount; i++) {
    particles.push({
      x: canvas.width / 2,
      y: -20,
      r: Math.random() * 4 + 2,
      color: MEMBER_COLORS[Math.floor(Math.random() * MEMBER_COLORS.length)],
      velocity: {
        x: (Math.random() - 0.5) * 15,
        y: Math.random() * 5 + 5
      },
      friction: 0.99,
      gravity: 0.2,
      rotation: Math.random() * 360,
      rotationSpeed: (Math.random() - 0.5) * 10,
      shape: Math.random() > 0.5 ? 'circle' : 'rect'
    });
  }
  
  let animationId;
  let opacity = 1;
  
  function render() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    let allDead = true;
    
    particles.forEach(p => {
      p.velocity.y += p.gravity;
      p.velocity.x *= p.friction;
      
      p.x += p.velocity.x;
      p.y += p.velocity.y;
      p.rotation += p.rotationSpeed;
      
      if (p.y < canvas.height) {
        allDead = false;
      }
      
      ctx.save();
      ctx.globalAlpha = opacity;
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rotation * Math.PI / 180);
      ctx.fillStyle = p.color;
      
      if (p.shape === 'circle') {
        ctx.beginPath();
        ctx.arc(0, 0, p.r, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.fillRect(-p.r, -p.r, p.r * 2, p.r * 2);
      }
      
      ctx.restore();
    });
    
    if (allDead) {
      cancelAnimationFrame(animationId);
      canvas.style.display = 'none';
    } else {
      animationId = requestAnimationFrame(render);
    }
  }
  
  render();
  
  setTimeout(() => {
    const fadeOut = setInterval(() => {
      opacity -= 0.05;
      if (opacity <= 0) {
        clearInterval(fadeOut);
        cancelAnimationFrame(animationId);
        canvas.style.display = 'none';
      }
    }, 50);
  }, 2500);
}

// --- MODALS ---
function openModal(modalId) {
  const modal = document.getElementById(modalId);
  if (modal) {
    modal.classList.add('active');
    const firstInput = modal.querySelector('input');
    if (firstInput) {
      setTimeout(() => firstInput.focus(), 100);
    }
  }
}

function closeModal(modalId) {
  const modal = document.getElementById(modalId);
  if (modal) {
    modal.classList.remove('active');
    const inputs = modal.querySelectorAll('input, select');
    inputs.forEach(input => {
      if (input.type === 'checkbox') {
        input.checked = false;
      } else {
        input.value = '';
      }
    });
  }
}

// --- NAVIGATION ---
function showScreen(screenName) {
  state.activeScreen = screenName;
  
  // Toggle screens
  document.querySelectorAll('.screen').forEach(screen => {
    screen.classList.remove('active');
  });
  const activeScreenEl = document.getElementById(`${screenName}-screen`);
  if (activeScreenEl) activeScreenEl.classList.add('active');
  
  // Toggle nav items
  document.querySelectorAll('.nav-item').forEach(item => {
    item.classList.remove('active');
  });
  const activeNavEl = document.getElementById(`nav-${screenName}`);
  if (activeNavEl) activeNavEl.classList.add('active');
  
  // Render appropriately
  if (screenName === 'dashboard') {
    renderDashboard();
  } else if (screenName === 'group') {
    renderGroupDetail();
  } else if (screenName === 'activity') {
    renderActivity();
  }
  
  // Close sidebar on mobile if open
  document.getElementById('sidebar').classList.remove('open');
  document.getElementById('sidebar-overlay').classList.remove('active');
}

// --- RENDER FUNCTIONS ---

function renderDashboard() {
  const groupsGrid = document.getElementById('groups-grid');
  const noGroups = document.getElementById('no-groups');
  
  let totalSpentVal = 0;
  let youOweVal = 0;
  let owedToYouVal = 0;
  
  if (state.groups.length === 0) {
    groupsGrid.innerHTML = '';
    noGroups.style.display = 'flex';
  } else {
    noGroups.style.display = 'none';
    groupsGrid.innerHTML = '';
    
    state.groups.forEach(group => {
      const me = group.members[0];
      let groupTotal = 0;
      let myTotalPaid = 0;
      let myTotalOwed = 0;
      
      group.expenses.forEach(exp => {
        groupTotal += exp.amount;
        if (exp.paidBy === me.id) {
          myTotalPaid += exp.amount;
        }
        const mySplit = exp.splitAmong.find(s => s.memberId === me.id);
        if (mySplit) {
          myTotalOwed += mySplit.amount;
        }
      });
      
      totalSpentVal += myTotalOwed;
      
      const myNet = myTotalPaid - myTotalOwed;
      if (myNet > 0) {
        owedToYouVal += myNet;
      } else if (myNet < 0) {
        youOweVal += Math.abs(myNet);
      }
      
      const lastExpDate = group.expenses.length > 0 
        ? getRelativeTime(group.expenses.sort((a,b) => new Date(b.date) - new Date(a.date))[0].date)
        : getRelativeTime(group.createdAt);
        
      const card = document.createElement('div');
      card.className = 'group-card';
      card.dataset.groupId = group.id;
      card.innerHTML = `
        <div class="group-card-header">
          <span class="group-card-emoji">${group.emoji}</span>
          <span class="group-card-name">${group.name}</span>
        </div>
        <div class="group-card-body">
          <div class="group-card-badges">
            <span class="badge">👥 ${group.members.length} members</span>
            <span class="badge">📝 ${group.expenses.length} expenses</span>
          </div>
        </div>
        <div class="group-card-footer">
          <span class="group-card-total">${formatCurrency(groupTotal)}</span>
          <span class="group-card-date">${lastExpDate}</span>
        </div>
      `;
      card.addEventListener('click', () => {
        state.activeGroupId = group.id;
        showScreen('group');
      });
      groupsGrid.appendChild(card);
    });
  }
  
  // Animate stats
  const totalEl = document.getElementById('stat-total-spent');
  const oweEl = document.getElementById('stat-you-owe');
  const owedEl = document.getElementById('stat-owed-to-you');
  const countEl = document.getElementById('stat-group-count');
  
  // Parse current visually displayed amount or 0 to animate from
  const parseCurrency = (str) => Number(str.replace(/[^0-9.-]+/g,"")) || 0;
  
  animateValue(totalEl, parseCurrency(totalEl.textContent), totalSpentVal, 800);
  animateValue(oweEl, parseCurrency(oweEl.textContent), youOweVal, 800);
  animateValue(owedEl, parseCurrency(owedEl.textContent), owedToYouVal, 800);
  animateValue(countEl, parseInt(countEl.textContent) || 0, state.groups.length, 800);
}

function renderGroupDetail() {
  if (!state.activeGroupId) return;
  const group = state.groups.find(g => g.id === state.activeGroupId);
  if (!group) return;
  
  document.getElementById('group-emoji').textContent = group.emoji;
  document.getElementById('group-name-display').textContent = group.name;
  
  const groupTotal = group.expenses.reduce((sum, exp) => sum + exp.amount, 0);
  document.getElementById('group-member-count').textContent = `${group.members.length} members · ${formatCurrency(groupTotal)} total`;
  
  // Render active tab content
  const activeTabBtn = document.querySelector('.group-tabs .tab-btn.active');
  const tabName = activeTabBtn ? activeTabBtn.dataset.tab : 'expenses';
  
  if (tabName === 'expenses') {
    renderExpenses(group);
  } else if (tabName === 'balances') {
    renderBalances(group);
  } else if (tabName === 'settle') {
    renderSettlement(group);
  }
}

function renderExpenses(group) {
  const list = document.getElementById('expense-list');
  const empty = document.getElementById('no-expenses');
  list.innerHTML = '';
  
  if (group.expenses.length === 0) {
    empty.style.display = 'flex';
  } else {
    empty.style.display = 'none';
    
    // Sort expenses newest first
    const sorted = [...group.expenses].sort((a,b) => new Date(b.date) - new Date(a.date));
    
    sorted.forEach(exp => {
      const payer = group.members.find(m => m.id === exp.paidBy);
      const cat = CATEGORIES[exp.category] || CATEGORIES['other'];
      const payerName = payer ? payer.name : 'Unknown';
      
      const item = document.createElement('div');
      item.className = 'expense-item';
      item.dataset.expenseId = exp.id;
      item.innerHTML = `
        <div class="expense-icon" style="background: ${cat.color}20; color: ${cat.color}">
          ${cat.emoji}
        </div>
        <div class="expense-details">
          <span class="expense-description">${exp.description}</span>
          <span class="expense-meta">
            <span class="expense-paid-by">Paid by ${payerName}</span>
            <span class="expense-date">${getRelativeTime(exp.date)}</span>
          </span>
        </div>
        <div class="expense-right">
          <span class="expense-amount">${formatCurrency(exp.amount)}</span>
          <button class="expense-delete" title="Delete expense">&times;</button>
        </div>
      `;
      
      item.querySelector('.expense-delete').addEventListener('click', (e) => {
        e.stopPropagation();
        confirmDeleteExpense(exp.id, group.id);
      });
      
      list.appendChild(item);
    });
  }
}

function renderBalances(group) {
  const list = document.getElementById('balance-list');
  list.innerHTML = '';
  
  const balances = calculateNetBalances(group);
  
  balances.forEach(b => {
    const item = document.createElement('div');
    item.className = 'balance-item';
    
    let amountClass = '';
    let displayAmount = formatCurrency(Math.abs(b.net));
    if (b.net > 0.01) {
      amountClass = 'positive';
      displayAmount = '+' + displayAmount;
    } else if (b.net < -0.01) {
      amountClass = 'negative';
      displayAmount = '-' + displayAmount;
    } else {
      displayAmount = formatCurrency(0);
    }
    
    item.innerHTML = `
      <div class="balance-avatar" style="background: ${b.member.color}">${getInitials(b.member.name)}</div>
      <span class="balance-name">${b.member.name}</span>
      <span class="balance-amount ${amountClass}">${displayAmount}</span>
    `;
    list.appendChild(item);
  });
  
  drawCategoryChart(group);
  drawMemberChart(group);
}

function renderSettlement(group) {
  const list = document.getElementById('settlement-list');
  const allSettled = document.getElementById('all-settled');
  list.innerHTML = '';
  
  const settlements = calculateSettlements(group);
  
  if (settlements.length === 0) {
    allSettled.style.display = 'flex';
    list.style.display = 'none';
    if (group.expenses.length > 0) {
      fireConfetti();
    }
  } else {
    allSettled.style.display = 'none';
    list.style.display = 'flex';
    
    settlements.forEach(s => {
      const from = group.members.find(m => m.id === s.from);
      const to = group.members.find(m => m.id === s.to);
      
      const item = document.createElement('div');
      item.className = 'settlement-item';
      item.innerHTML = `
        <div class="settlement-from">
          <div class="balance-avatar" style="background: ${from.color}">${getInitials(from.name)}</div>
          <span>${from.name}</span>
        </div>
        <div class="settlement-arrow">→</div>
        <div class="settlement-to">
          <div class="balance-avatar" style="background: ${to.color}">${getInitials(to.name)}</div>
          <span>${to.name}</span>
        </div>
        <span class="settlement-amount">${formatCurrency(s.amount)}</span>
        <button class="settle-item-btn btn btn-primary" data-from="${s.from}" data-to="${s.to}" data-amount="${s.amount}">Settle</button>
      `;
      
      item.querySelector('.settle-item-btn').addEventListener('click', (e) => {
        // Record a settlement expense
        const expense = {
          id: generateId('e'),
          description: `Settled debt`,
          amount: s.amount,
          paidBy: s.from,
          splitType: 'equal',
          splitAmong: [{ memberId: s.to, amount: s.amount }],
          category: 'other',
          date: new Date().toISOString()
        };
        group.expenses.push(expense);
        saveState();
        showToast('Settlement recorded!');
        renderGroupDetail(); // Re-render active tab
      });
      
      list.appendChild(item);
    });
  }
}

function renderActivity() {
  const list = document.getElementById('activity-list');
  const empty = document.getElementById('no-activity');
  list.innerHTML = '';
  
  let allExpenses = [];
  state.groups.forEach(g => {
    g.expenses.forEach(e => {
      allExpenses.push({ ...e, groupName: g.name });
    });
  });
  
  if (allExpenses.length === 0) {
    empty.style.display = 'flex';
  } else {
    empty.style.display = 'none';
    
    allExpenses.sort((a,b) => new Date(b.date) - new Date(a.date));
    
    allExpenses.forEach(exp => {
      const cat = CATEGORIES[exp.category] || CATEGORIES['other'];
      
      const item = document.createElement('div');
      item.className = 'expense-item';
      item.innerHTML = `
        <div class="expense-icon" style="background: ${cat.color}20; color: ${cat.color}">
          ${cat.emoji}
        </div>
        <div class="expense-details">
          <span class="expense-description">${exp.description} <span style="font-size:0.8em; opacity:0.7">(${exp.groupName})</span></span>
          <span class="expense-meta">
            <span class="expense-date">${getRelativeTime(exp.date)}</span>
          </span>
        </div>
        <div class="expense-right">
          <span class="expense-amount">${formatCurrency(exp.amount)}</span>
        </div>
      `;
      list.appendChild(item);
    });
  }
}

// --- ALGORITHMS & MATH ---

function calculateNetBalances(group) {
  // member id -> net balance
  const balances = {};
  group.members.forEach(m => { balances[m.id] = 0; });
  
  group.expenses.forEach(exp => {
    if (balances[exp.paidBy] !== undefined) {
      balances[exp.paidBy] += exp.amount;
    }
    exp.splitAmong.forEach(split => {
      if (balances[split.memberId] !== undefined) {
        balances[split.memberId] -= split.amount;
      }
    });
  });
  
  return group.members.map(m => ({
    member: m,
    net: balances[m.id]
  }));
}

function calculateSettlements(group) {
  const balances = calculateNetBalances(group);
  
  const debtors = [];
  const creditors = [];
  
  balances.forEach(b => {
    if (b.net < -0.01) debtors.push({ id: b.member.id, amount: Math.abs(b.net) });
    else if (b.net > 0.01) creditors.push({ id: b.member.id, amount: b.net });
  });
  
  debtors.sort((a,b) => b.amount - a.amount);
  creditors.sort((a,b) => b.amount - a.amount);
  
  const settlements = [];
  let d = 0;
  let c = 0;
  
  while (d < debtors.length && c < creditors.length) {
    const debtor = debtors[d];
    const creditor = creditors[c];
    
    const amount = Math.min(debtor.amount, creditor.amount);
    
    if (amount > 0.01) {
      settlements.push({
        from: debtor.id,
        to: creditor.id,
        amount: Math.round(amount * 100) / 100
      });
    }
    
    debtor.amount -= amount;
    creditor.amount -= amount;
    
    if (debtor.amount < 0.01) d++;
    if (creditor.amount < 0.01) c++;
  }
  
  return settlements;
}

// --- CHARTS ---

function drawCategoryChart(group) {
  const canvas = document.getElementById('category-chart');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const legend = document.getElementById('category-legend');
  
  const cx = canvas.width / 2;
  const cy = canvas.height / 2;
  const radius = Math.min(cx, cy) - 10;
  const innerRadius = radius * 0.6;
  
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  legend.innerHTML = '';
  
  const catTotals = {};
  let totalSpent = 0;
  
  group.expenses.forEach(exp => {
    catTotals[exp.category] = (catTotals[exp.category] || 0) + exp.amount;
    totalSpent += exp.amount;
  });
  
  if (totalSpent === 0) {
    // Empty state (dark theme)
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.fillStyle = '#1e1e30';
    ctx.fill();
    
    ctx.beginPath();
    ctx.arc(cx, cy, innerRadius, 0, Math.PI * 2);
    ctx.fillStyle = '#0f0f1a';
    ctx.fill();
    
    ctx.fillStyle = '#64748b';
    ctx.font = '14px Inter';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('No data', cx, cy);
    return;
  }
  
  let startAngle = -Math.PI / 2;
  
  Object.entries(catTotals).forEach(([cat, amount]) => {
    if (amount <= 0) return;
    
    const sliceAngle = (amount / totalSpent) * 2 * Math.PI;
    const endAngle = startAngle + sliceAngle;
    const catData = CATEGORIES[cat];
    
    ctx.beginPath();
    ctx.arc(cx, cy, radius, startAngle, endAngle);
    ctx.arc(cx, cy, innerRadius, endAngle, startAngle, true);
    ctx.fillStyle = catData.color;
    ctx.fill();
    
    // Add gap
    ctx.lineWidth = 2;
    ctx.strokeStyle = '#0f0f1a';
    ctx.stroke();
    
    startAngle = endAngle;
    
    // Legend item
    const item = document.createElement('div');
    item.style.display = 'flex';
    item.style.alignItems = 'center';
    item.style.marginBottom = '8px';
    item.style.fontSize = '12px';
    
    item.innerHTML = `
      <span style="display:inline-block; width:12px; height:12px; border-radius:50%; background:${catData.color}; margin-right:8px;"></span>
      <span style="flex:1;">${catData.label}</span>
      <span style="font-weight:600;">${formatCurrency(amount)}</span>
    `;
    legend.appendChild(item);
  });
  
  // Center text
  // Center text (needs inner circle bg first)
  ctx.beginPath();
  ctx.arc(cx, cy, innerRadius, 0, Math.PI * 2);
  ctx.fillStyle = '#0f0f1a';
  ctx.fill();
  
  ctx.fillStyle = '#94a3b8';
  ctx.font = 'bold 14px Inter';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('Total', cx, cy - 10);
  ctx.fillStyle = '#e2e8f0';
  ctx.font = 'bold 16px Inter';
  ctx.fillText(formatCurrency(totalSpent), cx, cy + 12);
}

function drawMemberChart(group) {
  const canvas = document.getElementById('member-chart');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  
  const memberTotals = {};
  group.members.forEach(m => memberTotals[m.id] = { name: m.name, color: m.color, total: 0 });
  
  let maxTotal = 0;
  group.expenses.forEach(exp => {
    if (memberTotals[exp.paidBy]) {
      memberTotals[exp.paidBy].total += exp.amount;
      maxTotal = Math.max(maxTotal, memberTotals[exp.paidBy].total);
    }
  });
  
  const data = Object.values(memberTotals).sort((a,b) => b.total - a.total);
  
  if (maxTotal === 0) {
    ctx.fillStyle = '#94a3b8';
    ctx.font = '14px Inter';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('No spending yet', canvas.width/2, canvas.height/2);
    return;
  }
  
  const barHeight = 24;
  const gap = 16;
  const startY = 20;
  const textWidth = 80;
  const maxBarWidth = canvas.width - textWidth - 60;
  
  data.forEach((item, i) => {
    const y = startY + i * (barHeight + gap);
    if (y > canvas.height - barHeight) return; // limit rows
    
    // Name
    ctx.fillStyle = '#94a3b8';
    ctx.font = '12px Inter';
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';
    
    let name = item.name;
    if (name.length > 10) name = name.substring(0, 8) + '...';
    ctx.fillText(name, textWidth - 10, y + barHeight/2);
    
    // Bar
    const barWidth = Math.max((item.total / maxTotal) * maxBarWidth, 2);
    
    ctx.beginPath();
    ctx.roundRect(textWidth, y, barWidth, barHeight, 4);
    ctx.fillStyle = item.color;
    ctx.fill();
    
    // Value
    ctx.fillStyle = '#e2e8f0';
    ctx.textAlign = 'left';
    ctx.fillText(formatCurrency(item.total), textWidth + barWidth + 8, y + barHeight/2);
  });
}

// --- FORMS & ACTIONS ---

function addGroup() {
  const nameInput = document.getElementById('group-name-input');
  const myNameInput = document.getElementById('your-name-input');
  const selectedEmojiBtn = document.querySelector('.emoji-btn.selected');
  
  const name = nameInput.value.trim();
  const myName = myNameInput.value.trim();
  const emoji = selectedEmojiBtn ? selectedEmojiBtn.dataset.emoji : '🍕';
  
  if (!name) {
    showToast('Group name is required', 'error');
    return;
  }
  
  if (!myName) {
    showToast('Your name is required', 'error');
    return;
  }
  
  const newGroup = {
    id: generateId('g'),
    name,
    emoji,
    members: [
      { id: generateId('m'), name: myName, color: MEMBER_COLORS[0] }
    ],
    expenses: [],
    createdAt: new Date().toISOString()
  };
  
  state.groups.push(newGroup);
  saveState();
  closeModal('add-group-modal');
  
  state.activeGroupId = newGroup.id;
  showToast('Group created successfully!');
  
  // Go to dashboard if coming from welcome, otherwise to group
  if (state.activeScreen === 'welcome') {
    showScreen('dashboard');
  } else {
    showScreen('dashboard'); // Always go to dashboard to see the new group, or directly to group? Let's go to dashboard as requested in spec: "navigate to dashboard"
  }
}

let deleteTarget = null;

function promptDeleteGroup() {
  if (!state.activeGroupId) return;
  const group = state.groups.find(g => g.id === state.activeGroupId);
  if (!group) return;
  
  document.getElementById('confirm-modal-message').textContent = `Are you sure you want to delete the group "${group.name}"? This action cannot be undone.`;
  deleteTarget = { type: 'group', id: group.id };
  openModal('confirm-modal');
}

function executeDelete() {
  if (!deleteTarget) return;
  
  if (deleteTarget.type === 'group') {
    state.groups = state.groups.filter(g => g.id !== deleteTarget.id);
    if (state.activeGroupId === deleteTarget.id) {
      state.activeGroupId = null;
    }
    saveState();
    closeModal('confirm-modal');
    showToast('Group deleted');
    showScreen('dashboard');
  } else if (deleteTarget.type === 'expense') {
    const group = state.groups.find(g => g.id === deleteTarget.groupId);
    if (group) {
      group.expenses = group.expenses.filter(e => e.id !== deleteTarget.id);
      saveState();
      closeModal('confirm-modal');
      showToast('Expense deleted');
      renderGroupDetail();
    }
  }
  
  deleteTarget = null;
}

function confirmDeleteExpense(expenseId, groupId) {
  document.getElementById('confirm-modal-message').textContent = `Are you sure you want to delete this expense?`;
  deleteTarget = { type: 'expense', id: expenseId, groupId };
  openModal('confirm-modal');
}

function handleAddMemberSubmit() {
  if (!state.activeGroupId) return;
  const group = state.groups.find(g => g.id === state.activeGroupId);
  if (!group) return;
  
  const nameInput = document.getElementById('member-name-input');
  const name = nameInput.value.trim();
  
  if (!name) {
    showToast('Member name is required', 'error');
    return;
  }
  
  if (group.members.some(m => m.name.toLowerCase() === name.toLowerCase())) {
    showToast('Member with this name already exists', 'error');
    return;
  }
  
  const colorIndex = group.members.length % MEMBER_COLORS.length;
  
  group.members.push({
    id: generateId('m'),
    name: name,
    color: MEMBER_COLORS[colorIndex]
  });
  
  saveState();
  closeModal('add-member-modal');
  showToast('Member added!');
  renderGroupDetail();
}

function prepareExpenseModal() {
  if (!state.activeGroupId) return;
  const group = state.groups.find(g => g.id === state.activeGroupId);
  if (!group) return;
  
  // Populate paid by
  const select = document.getElementById('expense-paidby-select');
  select.innerHTML = '';
  group.members.forEach(m => {
    const opt = document.createElement('option');
    opt.value = m.id;
    opt.textContent = m.name;
    select.appendChild(opt);
  });
  
  // Default split type
  document.querySelectorAll('.split-type-btn').forEach(b => b.classList.remove('active'));
  document.querySelector('.split-type-btn[data-split="equal"]').classList.add('active');
  
  updateSplitMembersList('equal', group);
}

function updateSplitMembersList(splitType, group) {
  const container = document.getElementById('split-members-list');
  const hint = document.getElementById('split-hint');
  container.innerHTML = '';
  
  if (splitType === 'equal') hint.textContent = 'Selected members will share the cost equally';
  else if (splitType === 'unequal') hint.textContent = 'Enter exact amounts for each member';
  else if (splitType === 'percentage') hint.textContent = 'Enter percentage for each member (must total 100%)';
  
  group.members.forEach(m => {
    const row = document.createElement('div');
    row.className = 'split-member-row';
    row.style.display = 'flex';
    row.style.alignItems = 'center';
    row.style.marginBottom = '10px';
    
    let inputHtml = '';
    if (splitType === 'unequal') {
      inputHtml = `<input type="number" class="form-input split-val-input" data-member="${m.id}" placeholder="₹0" min="0" step="1" style="width:100px; margin-left:auto;">`;
    } else if (splitType === 'percentage') {
      inputHtml = `<input type="number" class="form-input split-val-input" data-member="${m.id}" placeholder="0%" min="0" max="100" step="1" style="width:100px; margin-left:auto;">`;
    }
    
    row.innerHTML = `
      <label style="display:flex; alignItems:center; flex:1; cursor:pointer;">
        <input type="checkbox" class="split-checkbox" value="${m.id}" checked style="margin-right:8px;">
        ${m.name}
      </label>
      ${inputHtml}
    `;
    
    const checkbox = row.querySelector('.split-checkbox');
    const input = row.querySelector('.split-val-input');
    
    if (input) {
      checkbox.addEventListener('change', () => {
        input.disabled = !checkbox.checked;
        if (!checkbox.checked) input.value = '';
      });
    }
    
    container.appendChild(row);
  });
}

function handleAddExpenseSubmit() {
  if (!state.activeGroupId) return;
  const group = state.groups.find(g => g.id === state.activeGroupId);
  if (!group) return;
  
  const desc = document.getElementById('expense-desc-input').value.trim();
  const amountStr = document.getElementById('expense-amount-input').value;
  const amount = parseFloat(amountStr);
  const paidBy = document.getElementById('expense-paidby-select').value;
  const category = document.getElementById('expense-category-select').value;
  
  const splitType = document.querySelector('.split-type-btn.active').dataset.split;
  
  if (!desc || isNaN(amount) || amount <= 0) {
    showToast('Valid description and amount are required', 'error');
    return;
  }
  
  const splitAmong = [];
  const rows = document.querySelectorAll('#split-members-list > div');
  let selectedCount = 0;
  let customSum = 0;
  
  // Validate and collect split data
  for (let row of rows) {
    const cb = row.querySelector('.split-checkbox');
    if (cb.checked) {
      selectedCount++;
      const memberId = cb.value;
      if (splitType === 'equal') {
        splitAmong.push({ memberId, amount: 0 }); // Will calculate below
      } else {
        const input = row.querySelector('.split-val-input');
        const val = parseFloat(input.value) || 0;
        customSum += val;
        splitAmong.push({ memberId, val });
      }
    }
  }
  
  if (selectedCount === 0) {
    showToast('Select at least one member to split with', 'error');
    return;
  }
  
  // Process based on split type
  if (splitType === 'equal') {
    const splitAmount = Math.round((amount / selectedCount) * 100) / 100;
    // Fix rounding errors by giving difference to the first person
    let totalAssigned = 0;
    splitAmong.forEach((s, i) => {
      s.amount = splitAmount;
      totalAssigned += splitAmount;
    });
    const diff = amount - totalAssigned;
    if (Math.abs(diff) > 0.001) {
      splitAmong[0].amount += diff;
    }
  } else if (splitType === 'unequal') {
    if (Math.abs(customSum - amount) > 0.01) {
      showToast(`Unequal amounts must sum up to total (₹${amount})`, 'error');
      return;
    }
    splitAmong.forEach(s => {
      s.amount = s.val;
      delete s.val;
    });
  } else if (splitType === 'percentage') {
    if (Math.abs(customSum - 100) > 0.01) {
      showToast(`Percentages must sum up to 100%`, 'error');
      return;
    }
    splitAmong.forEach(s => {
      s.amount = Math.round((amount * (s.val / 100)) * 100) / 100;
      delete s.val;
    });
    
    // Fix rounding errors
    const sum = splitAmong.reduce((acc, s) => acc + s.amount, 0);
    const diff = amount - sum;
    if (Math.abs(diff) > 0.001) {
      splitAmong[0].amount += diff;
    }
  }
  
  const expense = {
    id: generateId('e'),
    description: desc,
    amount: amount,
    paidBy: paidBy,
    splitType: splitType,
    splitAmong: splitAmong,
    category: category,
    date: new Date().toISOString()
  };
  
  group.expenses.push(expense);
  saveState();
  
  closeModal('add-expense-modal');
  showToast('Expense added successfully!');
  renderGroupDetail(); // Re-renders the active tab
}

// --- SETUP ---

function setupEventListeners() {
  // Navigation
  document.querySelectorAll('.nav-item').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const screen = e.currentTarget.dataset.screen;
      showScreen(screen);
    });
  });
  
  // Mobile sidebar
  const toggleBtn = document.getElementById('menu-toggle');
  const sidebar = document.getElementById('sidebar');
  const overlay = document.getElementById('sidebar-overlay');
  
  if (toggleBtn && sidebar && overlay) {
    toggleBtn.addEventListener('click', () => {
      sidebar.classList.add('open');
      overlay.classList.add('active');
    });
    overlay.addEventListener('click', () => {
      sidebar.classList.remove('open');
      overlay.classList.remove('active');
    });
  }
  
  // Welcome & Dashboard create group
  const createFirst = document.getElementById('create-first-group');
  if (createFirst) createFirst.addEventListener('click', () => openModal('add-group-modal'));
  
  const addGroupBtn = document.getElementById('add-group-btn');
  if (addGroupBtn) addGroupBtn.addEventListener('click', () => openModal('add-group-modal'));
  
  // Emoji Grid logic
  document.querySelectorAll('.emoji-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      document.querySelectorAll('.emoji-btn').forEach(b => b.classList.remove('selected'));
      e.currentTarget.classList.add('selected');
    });
  });
  
  // Create group submit
  document.getElementById('create-group-submit')?.addEventListener('click', addGroup);
  
  // Back to dashboard
  document.getElementById('back-to-dashboard')?.addEventListener('click', () => {
    state.activeGroupId = null;
    showScreen('dashboard');
  });
  
  // Group detail buttons
  document.getElementById('add-member-btn')?.addEventListener('click', () => openModal('add-member-modal'));
  document.getElementById('add-expense-btn')?.addEventListener('click', () => {
    prepareExpenseModal();
    openModal('add-expense-modal');
  });
  document.getElementById('delete-group-btn')?.addEventListener('click', promptDeleteGroup);
  
  // Tab switching
  document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      // Deactivate all
      document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
      document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
      
      // Activate clicked
      const targetTab = e.currentTarget.dataset.tab;
      e.currentTarget.classList.add('active');
      document.getElementById(`${targetTab}-tab`).classList.add('active');
      
      renderGroupDetail(); // Re-render content inside tab
    });
  });
  
  // Add Member submit
  document.getElementById('add-member-submit')?.addEventListener('click', handleAddMemberSubmit);
  
  // Split type toggles
  document.querySelectorAll('.split-type-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      document.querySelectorAll('.split-type-btn').forEach(b => b.classList.remove('active'));
      e.currentTarget.classList.add('active');
      
      const group = state.groups.find(g => g.id === state.activeGroupId);
      if (group) {
        updateSplitMembersList(e.currentTarget.dataset.split, group);
      }
    });
  });
  
  // Add Expense submit
  document.getElementById('add-expense-submit')?.addEventListener('click', handleAddExpenseSubmit);
  
  // Modals closing
  document.querySelectorAll('[data-close-modal]').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const modal = e.target.closest('.modal-overlay');
      if (modal) closeModal(modal.id);
    });
  });
  
  document.querySelectorAll('.modal-overlay').forEach(overlay => {
    overlay.addEventListener('mousedown', (e) => {
      if (e.target === overlay) {
        closeModal(overlay.id);
      }
    });
  });
  
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      document.querySelectorAll('.modal-overlay.active').forEach(modal => {
        closeModal(modal.id);
      });
    }
  });
  
  // Confirm Modal yes
  document.getElementById('confirm-modal-yes')?.addEventListener('click', executeDelete);
  
  // Resize to update charts correctly
  window.addEventListener('resize', () => {
    if (state.activeScreen === 'group' && document.querySelector('.tab-btn[data-tab="balances"]').classList.contains('active')) {
      const group = state.groups.find(g => g.id === state.activeGroupId);
      if (group) {
        drawCategoryChart(group);
        drawMemberChart(group);
      }
    }
  });
}

function init() {
  loadState();
  setupEventListeners();
  
  if (state.groups.length === 0) {
    showScreen('welcome');
  } else {
    showScreen('dashboard');
  }
}

document.addEventListener('DOMContentLoaded', init);
