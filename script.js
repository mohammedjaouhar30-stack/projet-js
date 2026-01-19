/* ========== HOTEL MANAGEMENT SYSTEM - OPTIMIZED ========== */
const demoData = {
    rooms: [
        { id: 101, number: "101", type: "standard", floor: "1", price: 150, capacity: 2, status: "free", amenities: ["wifi", "tv", "ac"] },
        { id: 102, number: "102", type: "standard", floor: "1", price: 150, capacity: 2, status: "occupied", client: "Dupont Jean", checkin: "2024-01-15", checkout: "2024-01-18", amenities: ["wifi", "tv", "ac", "safe"] },
        { id: 103, number: "103", type: "deluxe", floor: "1", price: 250, capacity: 3, status: "reserved", client: "Martin Sophie", checkin: "2024-01-20", checkout: "2024-01-25", amenities: ["wifi", "tv", "ac", "minibar", "balcony"] },
        { id: 201, number: "201", type: "suite", floor: "2", price: 450, capacity: 2, status: "free", amenities: ["wifi", "tv", "ac", "minibar", "safe", "balcony", "jacuzzi"] },
        { id: 202, number: "202", type: "deluxe", floor: "2", price: 280, capacity: 2, status: "occupied", client: "Dubois Pierre", checkin: "2024-01-10", checkout: "2024-01-25", amenities: ["wifi", "tv", "ac", "minibar", "balcony"] },
        { id: 301, number: "301", type: "suite", floor: "3", price: 1500, capacity: 4, status: "free", amenities: ["wifi", "tv", "ac", "minibar", "safe", "balcony", "jacuzzi", "kitchen"] },
        { id: 302, number: "302", type: "deluxe", floor: "3", price: 320, capacity: 2, status: "maintenance", amenities: ["wifi", "tv", "ac", "minibar"] },
        { id: 401, number: "401", type: "standard", floor: "4", price: 180, capacity: 2, status: "reserved", client: "Leroy Marie", checkin: "2024-01-22", checkout: "2024-01-26", amenities: ["wifi", "tv", "ac"] }],
    clients: [
        { id: 1, firstName: "Jean", lastName: "Dupont", email: "jean.dupont@email.com", phone: "+33 1 23 45 67 89", lastStay: "2024-01-15", status: "active", type: "vip" },
        { id: 2, firstName: "Sophie", lastName: "Martin", email: "sophie.martin@email.com", phone: "+33 6 12 34 56 78", lastStay: "2023-12-10", status: "active", type: "regular" },
        { id: 3, firstName: "Pierre", lastName: "Dubois", email: "pierre.dubois@email.com", phone: "+33 7 89 01 23 45", lastStay: "2024-01-10", status: "active", type: "corporate" },
        { id: 4, firstName: "Marie", lastName: "Leroy", email: "marie.leroy@email.com", phone: "+33 6 78 90 12 34", lastStay: "2023-11-25", status: "active", type: "regular" },
        { id: 5, firstName: "Thomas", lastName: "Moreau", email: "thomas.moreau@email.com", phone: "+33 7 45 67 89 01", lastStay: "2024-01-05", status: "inactive", type: "tour" },
        { id: 6, firstName: "Emma", lastName: "Wilson", email: "emma.wilson@email.com", phone: "+44 20 7123 4567", lastStay: "2024-01-10", status: "active", type: "vip" },
        { id: 7, firstName: "Robert", lastName: "Smith", email: "robert.smith@email.com", phone: "+1 212 456 7890", lastStay: "2023-12-20", status: "active", type: "corporate" }],
    bookings: [
        { id: 1, roomNumber: "102", client: "Jean Dupont", checkin: "2024-01-15", checkout: "2024-01-18", amount: 450, status: "checked-in" },
        { id: 2, roomNumber: "202", client: "Pierre Dubois", checkin: "2024-01-10", checkout: "2024-01-25", amount: 4200, status: "checked-in" },
        { id: 3, roomNumber: "103", client: "Sophie Martin", checkin: "2024-01-20", checkout: "2024-01-25", amount: 1250, status: "confirmed" },
        { id: 4, roomNumber: "401", client: "Marie Leroy", checkin: "2024-01-22", checkout: "2024-01-26", amount: 720, status: "confirmed" },
        { id: 5, roomNumber: "205", client: "Thomas Moreau", checkin: "2024-01-18", checkout: "2024-01-20", amount: 300, status: "pending" } ],
    todayArrivals: [
        { room: "102", client: "Jean Dupont", time: "14:00" },
        { room: "205", client: "Thomas Moreau", time: "15:00" },
        { room: "301", client: "Robert Smith", time: "16:00" } ],
    todayDepartures: [
        { room: "202", client: "Pierre Dubois", time: "11:00" },
        { room: "107", client: "Emma Wilson", time: "12:00" } ]};
const appState = {
    currentUser: null,
    darkMode: false,
    sidebarCollapsed: false,
    currentPage: 'dashboard',
    currentTab: 'current',
    roomFilter: 'all',
    roomStatusFilter: [],
    roomSearch: ''};
let occupancyChart = null;
/* ========== UTILITIES ========== */
const $ = (id) => document.getElementById(id);
const $$ = (sel) => document.querySelectorAll(sel);
const create = (tag, cls, html) => {
    const el = document.createElement(tag);
    if (cls) el.className = cls;
    if (html) el.innerHTML = html;
    return el;};
const statusText = {
    free: 'Libre', occupied: 'Occupée', reserved: 'Réservée', maintenance: 'Maintenance'};
const typeText = {
    suite: 'Suite', deluxe: 'Deluxe', standard: 'Standard'};
const statusConfig = {
    'checked-in': { class: 'success', text: 'En cours' },
    'confirmed': { class: 'warning', text: 'Confirmée' },
    'pending': { class: 'danger', text: 'En attente' },
    'checked-out': { class: 'info', text: 'Terminée' },
    'cancelled': { class: 'danger', text: 'Annulée' }};
/* ========== FORM HANDLERS - FIXED ========== */
const setupForm = (formId, handler) => {
    const form = $(formId);
    if (!form) return;
    // Remove any existing event listeners
    const newForm = form.cloneNode(true);
    form.parentNode.replaceChild(newForm, form);
    // Add submit handler to the new form
    newForm.addEventListener("submit", (e) => {
        e.preventDefault();
        handler(new FormData(newForm), newForm); });
    // Also add click handlers to any submit buttons inside the form
    newForm.querySelectorAll('button[type="submit"]').forEach(btn => {
        btn.addEventListener("click", (e) => {
            if (!newForm.reportValidity()) {
                e.preventDefault();
                return; }});});
    // Add click handlers to modal close buttons inside the form
    newForm.querySelectorAll('.modal-close').forEach(btn => {
        btn.addEventListener("click", (e) => {
            e.preventDefault();
            closeModal(); });});
    return newForm;};
function setupFormHandlers() {
    // Room Form
    setupForm("addRoomForm", (data, form) => {
        if (demoData.rooms.some(r => r.number === data.get("number"))) {
            showNotification("error", "Erreur", "Cette chambre existe déjà");
            return false; }
        demoData.rooms.push({
            id: Date.now(),
            number: data.get("number"),
            type: data.get("type"),
            floor: data.get("floor"),
            price: +data.get("price"),
            capacity: +data.get("capacity"),
            status: "free",
            amenities: ["wifi", "tv", "ac"] });  
        refreshUI('rooms');
        showNotification("success", "Chambre ajoutée", `Chambre ${data.get("number")} créée`);
        form.reset();
        closeModal();
        return true;});
    // Client Form
    setupForm("addClientForm", (data, form) => {
        demoData.clients.push({
            id: Date.now(),
            firstName: data.get("firstName"),
            lastName: data.get("lastName"),
            email: data.get("email"),
            phone: data.get("phone"),
            lastStay: "-",
            status: "active",
            type: data.get("type") });
        refreshUI('clients');
        showNotification("success", "Client ajouté", `${data.get("firstName")} ${data.get("lastName")} ajouté`);
        form.reset();
        closeModal();
        return true;});
    // Booking Form
    setupForm("addBookingForm", (data, form) => {
        const room = demoData.rooms.find(r => r.number === data.get("roomNumber"));
        if (!room || room.status !== "free") {
            showNotification("error", "Erreur", "Chambre non disponible");
            return false; }
        demoData.bookings.push({
            id: Date.now(),
            roomNumber: data.get("roomNumber"),
            client: data.get("client"),
            checkin: data.get("checkin"),
            checkout: data.get("checkout"),
            amount: +data.get("amount"),
            status: "confirmed"});
        Object.assign(room, {
            status: "reserved",
            client: data.get("client"),
            checkin: data.get("checkin"),
            checkout: data.get("checkout")});
        refreshUI('reservations');
        showNotification("success", "Réservation ajoutée", `Chambre ${room.number} réservée`);
        form.reset();
        closeModal();
        return true;});}
function refreshUI(context) {
    if (appState.currentPage === context || context === 'all') {
        if (context === 'rooms') loadRooms();
        if (context === 'clients') { loadClients(); updateClientStats(); }
        if (context === 'reservations') loadReservations(appState.currentTab);}
    updateRoomStats();
    updateBadges();}
/* ========== FORM MODALS ========== */
const formTemplates = {
    room: () => `
        <form id="addRoomForm" class="modal-form">
            <div class="form-group">
                <label>Numéro de chambre:</label>
                <input type="text" name="number" required placeholder="Ex: 101">
            </div>
            <div class="form-group">
                <label>Type:</label>
                <select name="type" required>
                    <option value="standard">Standard</option>
                    <option value="deluxe">Deluxe</option>
                    <option value="suite">Suite</option>
                </select>
            </div>
            <div class="form-row">
                <div class="form-group">
                    <label>Étage:</label>
                    <select name="floor" required>
                        ${[1,2,3,4,5].map(i => `<option value="${i}">${i}</option>`).join('')}
                    </select>
                </div>
                <div class="form-group">
                    <label>Capacité:</label>
                    <select name="capacity" required>
                        ${[1,2,3,4].map(i => `<option value="${i}" ${i===2?'selected':''}>${i} personne${i>1?'s':''}</option>`).join('')}
                    </select>
                </div>
            </div>
            <div class="form-group">
                <label>Prix par nuit (€):</label>
                <input type="number" name="price" min="50" max="5000" required placeholder="Ex: 150">
            </div>
            <div class="modal-footer">
                <button type="button" class="btn btn-secondary modal-close">Annuler</button>
                <button type="submit" class="btn btn-primary"><i class="fa fa-plus"></i> Ajouter</button>
            </div>
        </form>`,
    client: () => `
        <form id="addClientForm" class="modal-form">
            <div class="form-row">
                <div class="form-group">
                    <label>Prénom:</label>
                    <input type="text" name="firstName" required placeholder="Ex: Jean">
                </div>
                <div class="form-group">
                    <label>Nom:</label>
                    <input type="text" name="lastName" required placeholder="Ex: Dupont">
                </div>
            </div>
            <div class="form-group">
                <label>Email:</label>
                <input type="email" name="email" required placeholder="exemple@email.com">
            </div>
            <div class="form-group">
                <label>Téléphone:</label>
                <input type="tel" name="phone" required placeholder="+33 1 23 45 67 89">
            </div>
            <div class="form-group">
                <label>Type:</label>
                <select name="type" required>
                    <option value="regular">Régulier</option>
                    <option value="vip">VIP</option>
                    <option value="corporate">Entreprise</option>
                    <option value="tour">Touristique</option>
                </select>
            </div>
            <div class="modal-footer">
                <button type="button" class="btn btn-secondary modal-close">Annuler</button>
                <button type="submit" class="btn btn-primary"><i class="fa fa-user-plus"></i> Ajouter</button>
            </div>
        </form>`,
    booking: () => {
        const rooms = demoData.rooms.filter(r => r.status === 'free');
        if (!rooms.length) {
            showNotification("warning", "Aucune chambre disponible", "Toutes les chambres sont occupées");
            return null;}
        return `
            <form id="addBookingForm" class="modal-form">
                <div class="form-group">
                    <label>Chambre:</label>
                    <select name="roomNumber" required>
                        <option value="">Sélectionner</option>
                        ${rooms.map(r => `<option value="${r.number}">Chambre ${r.number} (${r.type} - ${r.price}€)</option>`).join('')}
                    </select>
                </div>
                <div class="form-group">
                    <label>Client:</label>
                    <input type="text" name="client" required placeholder="Nom du client">
                </div>
                <div class="form-row">
                    <div class="form-group">
                        <label>Arrivée:</label>
                        <input type="date" id="bookingCheckin" name="checkin" required>
                    </div>
                    <div class="form-group">
                        <label>Départ:</label>
                        <input type="date" id="bookingCheckout" name="checkout" required>
                    </div>
                </div>
                <div class="form-group">
                    <label>Montant (€):</label>
                    <input type="number" name="amount" min="0" required placeholder="Ex: 450">
                </div>
                <div class="modal-footer">
                    <button type="button" class="btn btn-secondary modal-close">Annuler</button>
                    <button type="submit" class="btn btn-primary"><i class="fa fa-calendar-plus"></i> Ajouter</button>
                </div>
            </form>`;}};
function openFormModal(type, title) {
    const content = formTemplates[type]();
    if (!content) return;
    openModal(title, `
        <div class="modal-header">
            <h3>${title}</h3>
            <button class="modal-close">&times;</button>
        </div>
        <div class="modal-body">${content}</div>`);
    if (type === 'booking') {
        const today = new Date();
        const tomorrow = new Date(today);
        tomorrow.setDate(today.getDate() + 1);
        setTimeout(() => {
            const checkinInput = document.getElementById('bookingCheckin');
            const checkoutInput = document.getElementById('bookingCheckout');
            if (checkinInput) checkinInput.value = today.toISOString().split('T')[0];
            if (checkoutInput) checkoutInput.value = tomorrow.toISOString().split('T')[0];
        }, 100); }
    // Setup form handlers after a small delay to ensure DOM is ready
    setTimeout(() => {
        setupFormHandlers();
    }, 100);}
/* ========== INITIALIZATION ========== */
document.addEventListener('DOMContentLoaded', () => {
    initLogin();
    initDateTime();
    initTheme();
    initCarousel();
    document.addEventListener('click', handleGlobalClick);
    // Setup form handlers immediately
    setupFormHandlers();
    const loginForm = $('loginForm');
    if (loginForm) {
        loginForm.addEventListener('submit', () => {
            setTimeout(() => {
                setupAddButtons();
            }, 1100); });}});
function initLogin() {
    const form = $('loginForm');
    if (!form) return;
    const validUsers = { 'admin': 'admin', 'manager': 'manager123', 'reception': 'reception' };
    form.addEventListener('submit', (e) => {
        e.preventDefault();
        const user = $('username').value.trim();
        const pass = $('password').value;
        if (validUsers[user] === pass) {
            $('loginError')?.classList.add('hidden');
            document.body.classList.add('loading');
            setTimeout(() => {
                appState.currentUser = {
                    username: user,
                    role: user === 'admin' ? 'Administrateur' : user === 'manager' ? 'Gérant' : 'Réceptionniste',
                    avatar: `https://i.pravatar.cc/150?img=${user === 'admin' ? 1 : user === 'manager' ? 2 : 3}`};
                $('loginPage').classList.add('hidden');
                $('appContainer').classList.remove('hidden');
                document.body.classList.remove('loading');
                $('userName').textContent = appState.currentUser.role;
                $('userRole').textContent = appState.currentUser.username;
                $('userAvatar').src = appState.currentUser.avatar;
                setupNavigation();
                setupEvents();
                setupAddButtons();
                loadDashboard();
                showNotification('success', 'Connexion réussie', `Bienvenue ${user} !`);
            }, 1000);
        } else {
            const err = $('loginError');
            if (err) {
                err.textContent = 'Identifiants incorrects';
                err.classList.remove('hidden');
            } } });}
function initDateTime() {
    const update = () => {
        const el = $('currentDateTime');
        if (el) el.textContent = new Date().toLocaleDateString('fr-FR', {
            weekday: 'long', year: 'numeric', month: 'long', day: 'numeric',
            hour: '2-digit', minute: '2-digit', second: '2-digit' }); };
    update();
    setInterval(update, 1000);}
function initTheme() {
    const toggle = $('themeToggle');
    if (!toggle) return;
    if (localStorage.getItem('hotelTheme') === 'dark') {
        appState.darkMode = true;
        document.body.classList.add('dark-mode');
        toggle.innerHTML = '<i class="fa fa-sun"></i>';}
    toggle.addEventListener('click', () => {
        appState.darkMode = !appState.darkMode;
        document.body.classList.toggle('dark-mode', appState.darkMode);
        localStorage.setItem('hotelTheme', appState.darkMode ? 'dark' : 'light');
        toggle.innerHTML = `<i class="fa fa-${appState.darkMode ? 'sun' : 'moon'}"></i>`; });}
function initCarousel() {
    const images = [
        "https://images.unsplash.com/photo-1566073771259-6a8506099945?w=2070",
        "https://images.unsplash.com/photo-1582719508461-905c673771fd?w=2070",
        "https://images.unsplash.com/photo-1611892440504-42a792e24d32?w=2070"];
    let idx = 0;
    const bg = $('heroBackground');
    if (!bg) return;
    bg.style.backgroundImage = `linear-gradient(rgba(0,0,0,0.7), rgba(0,0,0,0.3)), url('${images[0]}')`;
    setInterval(() => {
        idx = (idx + 1) % images.length;
        bg.style.opacity = '0.7';
        setTimeout(() => {
            bg.style.backgroundImage = `linear-gradient(rgba(0,0,0,0.7), rgba(0,0,0,0.3)), url('${images[idx]}')`;
            bg.style.opacity = '1';
        }, 500);
    }, 8000);}
function setupAddButtons() {
    // Remove any existing listeners first by cloning the buttons
    const addRoomBtn = $('addRoomBtn');
    const addClientBtn = $('addClientBtn');
    const addBookingBtn = $('addBookingBtn');
    if (addRoomBtn) {
        addRoomBtn.replaceWith(addRoomBtn.cloneNode(true));
        $('addRoomBtn').addEventListener('click', () => openFormModal('room', 'Ajouter une chambre'));}
    if (addClientBtn) {
        addClientBtn.replaceWith(addClientBtn.cloneNode(true));
        $('addClientBtn').addEventListener('click', () => openFormModal('client', 'Ajouter un client'));}
    if (addBookingBtn) {
        addBookingBtn.replaceWith(addBookingBtn.cloneNode(true));
        $('addBookingBtn').addEventListener('click', () => openFormModal('booking', 'Ajouter une réservation')); }}
function setupNavigation() {
    $$('.sidebar-menu .menu-item').forEach(item => {
        item.addEventListener('click', (e) => {
            e.preventDefault();
            const page = item.getAttribute('data-page');
            if (page) {
                $$('.menu-item').forEach(i => i.classList.remove('active'));
                item.classList.add('active');
                switchPage(page);  } });});
    setupReservationTabs();
    setupRoomFilters();
    setupSettingsTabs();}
function setupReservationTabs() {
    $$('.reservations-tabs .tab-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            const tab = this.getAttribute('data-tab');
            $$('.tab-btn').forEach(b => {
                b.classList.remove('active');
                b.setAttribute('aria-selected', 'false'); });
            this.classList.add('active');
            this.setAttribute('aria-selected', 'true');
            appState.currentTab = tab;
            $$('.reservations-list').forEach(c => {
                c.classList.remove('active');
                c.setAttribute('hidden', 'true'); });
            const target = $(tab + 'Reservations');
            if (target) {
                target.classList.add('active');
                target.removeAttribute('hidden');}
            loadReservations(tab); }); });}
function setupRoomFilters() {
    $('roomSearch')?.addEventListener('input', function() {
        appState.roomSearch = this.value.toLowerCase();
        filterRooms();});
    $$('.filter-option').forEach(opt => {
        opt.addEventListener('change', function() {
            const status = this.value;
            if (this.checked) {
                if (!appState.roomStatusFilter.includes(status)) appState.roomStatusFilter.push(status);
            } else {
                appState.roomStatusFilter = appState.roomStatusFilter.filter(s => s !== status); }
            filterRooms(); }); });
    $$('.room-categories .category-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            $$('.category-btn').forEach(b => b.classList.remove('active'));
            this.classList.add('active');
            appState.roomFilter = this.getAttribute('data-category') || 'all';
            filterRooms(); }); });}
function setupSettingsTabs() {
    $$('.settings-tab').forEach(btn => {
        btn.addEventListener('click', function() {
            const tab = this.getAttribute('data-tab');
            $$('.settings-tab').forEach(b => {
                b.classList.remove('active');
                b.setAttribute('aria-selected', 'false');});
            this.classList.add('active');
            this.setAttribute('aria-selected', 'true');
            $$('.tab-pane').forEach(c => c.classList.remove('active'));
            $(tab + '-tab')?.classList.add('active');
        });  });}
function setupEvents() {
    $('toggleSidebar')?.addEventListener('click', () => {
        appState.sidebarCollapsed = !appState.sidebarCollapsed;
        $('sidebar')?.classList.toggle('collapsed', appState.sidebarCollapsed);
        $$('.main-content')[0]?.classList.toggle('expanded', appState.sidebarCollapsed);});
    $('userDropdownBtn')?.addEventListener('click', (e) => {
        e.stopPropagation();
        const menu = $('userMenu');
        menu?.classList.toggle('hidden');});
    $('logoutBtn')?.addEventListener('click', (e) => {
        e.preventDefault();
        appState.currentUser = null;
        $('appContainer').classList.add('hidden');
        $('loginPage').classList.remove('hidden');
        $('loginForm')?.reset();
        showNotification('info', 'Déconnexion', 'Vous avez été déconnecté');});
    $('filterBtn')?.addEventListener('click', (e) => {
        e.stopPropagation();
        $('filterMenu')?.classList.toggle('hidden'); });
    $('notificationsBtn')?.addEventListener('click', () => {
        showNotification('info', 'Notifications', '3 nouvelles notifications'); });
    $('helpBtn')?.addEventListener('click', () => switchPage('help'));}
function handleGlobalClick(e) {
    const userMenu = $('userMenu');
    const filterMenu = $('filterMenu');
    if (userMenu && !userMenu.contains(e.target) && e.target.id !== 'userDropdownBtn') {
        userMenu.classList.add('hidden');}
    if (filterMenu && !filterMenu.contains(e.target) && e.target.id !== 'filterBtn') {
        filterMenu.classList.add('hidden');}
    const roomCard = e.target.closest('.room-card');
    if (roomCard) {
        const roomNum = roomCard.querySelector('.room-number')?.textContent;
        openRoomModal(roomNum);}}
function switchPage(pageId) {
    $$('.page').forEach(p => p.classList.remove('active'));
    const target = $(pageId);
    if (target) {
        target.classList.add('active');
        appState.currentPage = pageId;
        const actions = {
            dashboard: loadDashboard,
            rooms: loadRooms,
            reservations: () => loadReservations(appState.currentTab || 'current'),
            clients: loadClients,
            invoices: loadInvoices };
        actions[pageId]?.();
        if (window.innerWidth < 768) {
            appState.sidebarCollapsed = true;
            $('sidebar')?.classList.add('collapsed');
            $$('.main-content')[0]?.classList.add('expanded');
        }  }}
/* ========== DASHBOARD ========== */
function loadDashboard() {
    updateRoomStats();
    updateBadges();
    updateClientStats();
    loadTodayArrivals();
    loadTodayDepartures();
    loadRecentBookings();
    initDashboardChart();}
function updateRoomStats() {
    const stats = {
        free: demoData.rooms.filter(r => r.status === 'free').length,
        occupied: demoData.rooms.filter(r => r.status === 'occupied').length,
        reserved: demoData.rooms.filter(r => r.status === 'reserved').length,
        maintenance: demoData.rooms.filter(r => r.status === 'maintenance').length};
    const total = demoData.rooms.length;
    const rate = total > 0 ? Math.round((stats.occupied / total) * 100) : 0;
    Object.entries({
        freeRooms: stats.free,
        occupiedRooms: stats.occupied,
        reservedRooms: stats.reserved,
        maintenanceRooms: stats.maintenance,
        availableRooms: stats.free,
        occupancyRate: `${rate}%`,
        revenueAmount: `${demoData.rooms.reduce((sum, r) => 
            (r.status === 'occupied' || r.status === 'reserved') ? sum + r.price : sum, 0).toLocaleString()} €`
    }).forEach(([id, val]) => {
        const el = $(id);
        if (el) el.textContent = val;}); 
    const bars = $$('.chart-bar');
    if (bars.length === 4) {
        bars[0].style.width = `${(stats.free / total) * 100}%`;
        bars[1].style.width = `${(stats.occupied / total) * 100}%`;
        bars[2].style.width = `${(stats.reserved / total) * 100}%`;
        bars[3].style.width = `${(stats.maintenance / total) * 100}%`; }}
function updateBadges() {
    $('roomsBadge').textContent = demoData.rooms.length;
    $('clientsBadge').textContent = demoData.clients.length;
    $('reservationsBadge').textContent = demoData.bookings.length;}
function updateClientStats() {
    $('totalClients').textContent = demoData.clients.length;
    $('vipClients').textContent = demoData.clients.filter(c => c.type === 'vip').length;
    $('repeatClients').textContent = demoData.clients.filter(c => c.lastStay !== '-').length;
    $('clientsCount').textContent = demoData.clients.filter(c => c.status === 'active').length;}
const createListItem = (data, type) => type === 'arrival' ? 
    `<li class="arrival-item">
        <div class="arrival-info">
            <div class="arrival-room">Chambre ${data.room}</div>
            <div class="arrival-client">${data.client}</div>
        </div>
        <div class="arrival-time">${data.time}</div>
        <button class="arrival-action btn-icon" onclick="checkInGuest('${data.room}')"><i class="fa fa-check"></i></button>
    </li>` :
    `<li class="departure-item">
        <div class="departure-info">
            <div class="departure-room">Chambre ${data.room}</div>
            <div class="departure-client">${data.client}</div>
        </div>
        <div class="departure-time">${data.time}</div>
        <button class="departure-action btn-icon" onclick="checkOutGuest('${data.room}')"><i class="fa fa-sign-out-alt"></i></button>
    </li>`;
function loadTodayArrivals() {
    const list = $('todayArrivals');
    if (list) list.innerHTML = demoData.todayArrivals.map(a => createListItem(a, 'arrival')).join('');}
function loadTodayDepartures() {
    const list = $('todayDepartures');
    if (list) list.innerHTML = demoData.todayDepartures.map(d => createListItem(d, 'departure')).join('');}
function loadRecentBookings() {
    const table = $('recentBookings');
    if (!table) return;
    table.innerHTML = [...demoData.bookings]
        .sort((a, b) => new Date(b.checkin) - new Date(a.checkin))
        .slice(0, 5)
        .map(b => {
            const cfg = statusConfig[b.status] || { class: 'info', text: b.status };
            return `<tr>
                <td>${b.roomNumber}</td>
                <td>${b.client}</td>
                <td>${b.checkin} → ${b.checkout}</td>
                <td><strong>${b.amount} €</strong></td>
                <td><span class="badge ${cfg.class}">${cfg.text}</span></td>
                <td><button class="btn-icon" onclick="viewBookingDetails(${b.id})"><i class="fa fa-eye"></i></button></td>
            </tr>`;
        }).join('');}
function initDashboardChart() {
    const ctx = $('occupancyChart');
    if (!ctx) return;
    if (occupancyChart) occupancyChart.destroy();
    occupancyChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'],
            datasets: [{
                label: "Taux d'occupation (%)",
                data: [65, 70, 75, 78, 82, 85, 80],
                borderColor: '#4e54c8',
                backgroundColor: 'rgba(78, 84, 200, 0.1)',
                borderWidth: 3,
                tension: 0.4,
                fill: true }]},
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: { legend: { display: false } },
            scales: {
                y: { beginAtZero: true, max: 100, ticks: { callback: v => v + '%' } }
            } } });}
/* ========== ROOMS ========== */
function loadRooms() {
    const grid = $('roomsGrid');
    if (!grid) return;
    grid.innerHTML = demoData.rooms.map(createRoomCard).join('');
    filterRooms();}
function createRoomCard(room) {
    return `
        <div class="room-card ${room.status}" data-room-id="${room.id}">
            <div class="room-header">
                <div class="room-number">${room.number}</div>
                <div class="room-status ${room.status}">${statusText[room.status]}</div>
            </div>
            <div class="room-type">${typeText[room.type]} • ${room.capacity} pers.</div>
            <div class="room-price">${room.price} € / nuit</div>
            <div class="room-amenities">
                ${room.amenities.map(a => `<span class="amenity-badge">${a}</span>`).join('')}
            </div>
            <div class="room-actions">
                <button class="btn-icon" title="Voir détails"><i class="fa fa-eye"></i></button>
                ${room.status === 'free' ? '<button class="btn-icon" title="Réserver"><i class="fa fa-calendar-plus"></i></button>' : ''}
                ${room.status === 'occupied' ? '<button class="btn-icon" title="Check-out"><i class="fa fa-sign-out-alt"></i></button>' : ''}
            </div>
        </div>`;}
function filterRooms() {
    $$('.room-card').forEach(card => {
        const room = demoData.rooms.find(r => r.id == card.dataset.roomId);
        if (!room) return card.style.display = 'none';
        const match = (
            (appState.roomSearch === '' || room.number.toLowerCase().includes(appState.roomSearch) || room.type.toLowerCase().includes(appState.roomSearch)) &&
            (appState.roomStatusFilter.length === 0 || appState.roomStatusFilter.includes(room.status)) &&
            (appState.roomFilter === 'all' || room.type === appState.roomFilter));
        card.style.display = match ? 'block' : 'none';});
    const visible = Array.from($$('.room-card')).filter(c => c.style.display !== 'none');
    let msg = $('noRoomsMessage');
    if (!visible.length && !msg) {
        msg = create('div', 'no-results', '<i class="fa fa-search"></i><h3>Aucune chambre trouvée</h3><p>Modifiez vos critères</p>');
        msg.id = 'noRoomsMessage';
        $('roomsGrid')?.appendChild(msg);
    } else if (visible.length && msg) {
        msg.remove();
 }}
/* ========== RESERVATIONS ========== */
function loadReservations(tab) {
    const container = $(tab + 'Reservations');
    if (!container) return;
    const filters = {
        current: b => b.status === 'checked-in' || b.status === 'checked-out',
        upcoming: b => b.status === 'confirmed' || b.status === 'pending',
        past: () => false}; 
    let bookings = demoData.bookings.filter(filters[tab] || (() => true));
    if (tab === 'past') {
        bookings = [
            { id: 6, roomNumber: "101", client: "Client Ancien", checkin: "2023-12-01", checkout: "2023-12-05", amount: 600, status: "checked-out" },
            { id: 7, roomNumber: "203", client: "Autre Client", checkin: "2023-11-20", checkout: "2023-11-25", amount: 1250, status: "checked-out" } ];}
    if (!bookings.length) {
        const msgs = { current: 'en cours', upcoming: 'à venir', past: 'passée' };
        container.innerHTML = `<div class="empty-state"><i class="fa fa-calendar-times"></i><h3>Aucune réservation</h3><p>Aucune réservation ${msgs[tab]}</p></div>`;
        return;}
    container.innerHTML = bookings.map(createBookingCard).join('');}
function createBookingCard(b) {
    const cfg = statusConfig[b.status] || { class: 'info', text: b.status };
    return `
        <div class="booking-card" data-booking-id="${b.id}">
            <div class="booking-header">
                <div><h4>Chambre ${b.roomNumber}</h4><p>${b.client}</p></div>
                <span class="badge ${cfg.class}">${cfg.text}</span>
            </div>
            <div class="booking-dates">
                <div><strong>Arrivée</strong><p>${b.checkin}</p></div>
                <div><strong>Départ</strong><p>${b.checkout}</p></div>
            </div>
            <div class="booking-footer">
                <strong>${b.amount} €</strong>
                <div class="booking-actions">
                    <button class="btn-icon" onclick="viewBookingDetails(${b.id})"><i class="fa fa-eye"></i></button>
                    <button class="btn-icon" onclick="editBooking(${b.id})"><i class="fa fa-edit"></i></button>
                </div>
            </div>
        </div>`;}
/* ========== CLIENTS ========== */
function loadClients() {
    const table = $('clientsTable');
    if (!table) return;
    const typeCfg = {
        vip: { class: 'vip', text: 'VIP' },
        regular: { class: 'info', text: 'Régulier' },
        corporate: { class: 'warning', text: 'Entreprise' },
        tour: { class: 'success', text: 'Touristique' } };
    table.innerHTML = demoData.clients.map(c => {
        const cfg = typeCfg[c.type] || { class: 'info', text: c.type };
        return `<tr data-client-id="${c.id}">
            <td>#${String(c.id).padStart(4, '0')}</td>
            <td><div class="client-name"><strong>${c.firstName} ${c.lastName}</strong><small>${c.email}</small></div></td>
            <td>${c.phone}</td>
            <td>${c.lastStay}</td>
            <td><span class="badge ${c.status === 'active' ? 'success' : 'danger'}">${c.status === 'active' ? 'Actif' : 'Inactif'}</span></td>
            <td><span class="badge ${cfg.class}">${cfg.text}</span></td>
            <td>
                <button class="btn-icon" onclick="viewClientProfile(${c.id})"><i class="fa fa-eye"></i></button>
                <button class="btn-icon" onclick="editClient(${c.id})"><i class="fa fa-edit"></i></button>
                <button class="btn-icon" onclick="deleteClient(${c.id})"><i class="fa fa-trash"></i></button>
            </td>
        </tr>`;}).join('');}
/* ========== INVOICES ========== */
function loadInvoices() {
    const table = $('invoicesTable');
    if (!table) return;
    const invoices = [
        { id: 'INV-2024-001', client: 'Jean Dupont', date: '2024-01-15', amount: 450, status: 'paid' },
        { id: 'INV-2024-002', client: 'Pierre Dubois', date: '2024-01-10', amount: 4200, status: 'pending' },
        { id: 'INV-2024-003', client: 'Sophie Martin', date: '2023-12-10', amount: 1250, status: 'paid' },
        { id: 'INV-2024-004', client: 'Marie Leroy', date: '2023-11-25', amount: 720, status: 'overdue' }];
    const statusCfg = { paid: { class: 'success', text: 'Payée' }, pending: { class: 'warning', text: 'En attente' }, overdue: { class: 'danger', text: 'En retard' } };
    table.innerHTML = invoices.map(inv => {
        const cfg = statusCfg[inv.status];
        return `<tr>
            <td><strong>${inv.id}</strong></td>
            <td>${inv.client}</td>
            <td>${inv.date}</td>
            <td><strong>${inv.amount} €</strong></td>
            <td><span class="badge ${cfg.class}">${cfg.text}</span></td>
            <td>
                <button class="btn-icon"><i class="fa fa-eye"></i></button>
                <button class="btn-icon"><i class="fa fa-download"></i></button>
                <button class="btn-icon"><i class="fa fa-envelope"></i></button>
            </td>
        </tr>`;
    }).join('');}
/* ========== NOTIFICATIONS ========== */
const notifIcons = { success: 'fa-check-circle', error: 'fa-exclamation-circle', warning: 'fa-exclamation-triangle', info: 'fa-info-circle' };
function showNotification(type, title, msg) {
    let container = $('notificationsContainer');
    if (!container) {
        container = create('div', 'notifications-container');
        container.id = 'notificationsContainer';
        document.body.appendChild(container);}
    const notif = create('div', `notification notification-${type}`, `
        <div class="notification-icon"><i class="fa ${notifIcons[type] || notifIcons.info}"></i></div>
        <div class="notification-content"><h4>${title}</h4><p>${msg}</p></div>
        <button class="notification-close" onclick="this.parentElement.remove()"><i class="fa fa-times"></i></button> `);
    container.appendChild(notif);
    setTimeout(() => notif.classList.add('show'), 10);
    setTimeout(() => {
        notif.classList.remove('show');
        setTimeout(() => notif.remove(), 300);
    }, 5000);}
/* ========== ROOM OPERATIONS ========== */
window.checkInGuest = (roomNumber) => {
    const room = demoData.rooms.find(r => r.number === roomNumber);
    if (!room) return;
    if (room.status === 'reserved') {
        room.status = 'occupied';
        const booking = demoData.bookings.find(b => b.roomNumber === roomNumber);
        if (booking) booking.status = 'checked-in';
        showNotification('success', 'Check-in réussi', `Client enregistré chambre ${roomNumber}`);
        refreshUI('all');
    } else {
        showNotification('warning', 'Check-in impossible', `Chambre ${roomNumber} non réservée`); }};
window.checkOutGuest = (roomNumber) => {
    const room = demoData.rooms.find(r => r.number === roomNumber);
    if (!room) return;
    if (room.status === 'occupied') {
        Object.assign(room, { status: 'free', client: '', checkin: '', checkout: '' });
        const booking = demoData.bookings.find(b => b.roomNumber === roomNumber);
        if (booking) booking.status = 'checked-out';
        showNotification('success', 'Check-out réussi', `Chambre ${roomNumber} disponible`);
        refreshUI('all');
    } else {
        showNotification('warning', 'Check-out impossible', `Chambre ${roomNumber} non occupée`);}};
window.bookRoom = (roomNumber) => {
    const room = demoData.rooms.find(r => r.number === roomNumber);
    if (!room) return;
    if (room.status === 'free') {
        openFormModal('booking', 'Ajouter une réservation');
        setTimeout(() => {
            const sel = document.querySelector('select[name="roomNumber"]');
            if (sel) sel.value = roomNumber;
        }, 100);
    } else {
        showNotification('warning', 'Réservation impossible', `Chambre ${roomNumber} non disponible`); }};
/* ========== MODALS ========== */
function openRoomModal(roomNumber) {
    const room = demoData.rooms.find(r => r.number === roomNumber);
    if (!room) return; 
    const content = `
        <div class="modal-header"><h3>Chambre ${room.number}</h3><button class="modal-close">&times;</button></div>
        <div class="modal-body">
            <div class="room-modal-info">
                <div class="info-row"><span class="label">Type:</span><span class="value">${typeText[room.type]}</span></div>
                <div class="info-row"><span class="label">Étage:</span><span class="value">${room.floor}</span></div>
                <div class="info-row"><span class="label">Capacité:</span><span class="value">${room.capacity} pers.</span></div>
                <div class="info-row"><span class="label">Prix:</span><span class="value">${room.price} €/nuit</span></div>
                <div class="info-row"><span class="label">Statut:</span><span class="value badge ${room.status}">${statusText[room.status]}</span></div>
                ${room.client ? `
                    <div class="info-row"><span class="label">Client:</span><span class="value">${room.client}</span></div>
                    <div class="info-row"><span class="label">Séjour:</span><span class="value">${room.checkin} → ${room.checkout}</span></div>` : ''}
                <div class="info-row"><span class="label">Équipements:</span><div class="amenities-list">${room.amenities.map(a => `<span class="amenity-tag">${a}</span>`).join('')}</div></div>
            </div>
        </div>
        <div class="modal-footer">
            ${room.status === 'free' ? `<button class="btn btn-primary" onclick="bookRoom('${room.number}')"><i class="fa fa-calendar-plus"></i> Réserver</button>` : 
              room.status === 'occupied' ? `<button class="btn btn-warning" onclick="checkOutGuest('${room.number}')"><i class="fa fa-sign-out-alt"></i> Check-out</button>` :
              room.status === 'reserved' ? `<button class="btn btn-success" onclick="checkInGuest('${room.number}')"><i class="fa fa-check"></i> Check-in</button>` : ''}
            <button class="btn btn-secondary modal-close">Fermer</button>
        </div>`;
    openModal('Détails chambre', content);}
window.viewBookingDetails = (id) => {
    const b = demoData.bookings.find(bk => bk.id == id);
    if (!b) return;
    openModal('Réservation', `
        <div class="modal-header"><h3>Réservation #${b.id}</h3><button class="modal-close">&times;</button></div>
        <div class="modal-body">
            <div class="detail-row"><span class="label">Chambre:</span><span>${b.roomNumber}</span></div>
            <div class="detail-row"><span class="label">Client:</span><span>${b.client}</span></div>
            <div class="detail-row"><span class="label">Arrivée:</span><span>${b.checkin}</span></div>
            <div class="detail-row"><span class="label">Départ:</span><span>${b.checkout}</span></div>
            <div class="detail-row"><span class="label">Montant:</span><span>${b.amount} €</span></div>
        </div>
        <div class="modal-footer"><button class="btn btn-secondary modal-close">Fermer</button></div>`);};
window.viewClientProfile = (id) => {
    const c = demoData.clients.find(cl => cl.id == id);
    if (!c) return;
    openModal('Profil client', `
        <div class="modal-header"><h3>Profil client</h3><button class="modal-close">&times;</button></div>
        <div class="modal-body">
            <div class="profile-header">
                <div class="avatar">${c.firstName[0]}${c.lastName[0]}</div>
                <div><h4>${c.firstName} ${c.lastName}</h4><p>${c.email}</p></div>
            </div>
            <div class="detail-row"><span class="label">Tél:</span><span>${c.phone}</span></div>
            <div class="detail-row"><span class="label">Dernier séjour:</span><span>${c.lastStay}</span></div>
        </div>
        <div class="modal-footer"><button class="btn btn-secondary modal-close">Fermer</button></div>`);};
function openModal(title, content) {
    closeModal();
    const modal = create('div', 'modal-overlay', `
        <div class="modal">
            <div class="modal-content">
                <h2 class="sr-only">${title}</h2>
                ${content}
            </div>
        </div>`);
    modal.id = 'customModal';
    document.body.appendChild(modal);
    document.body.style.overflow = 'hidden';
    // Add close handler to modal overlay
    modal.addEventListener('click', (e) => { 
        if (e.target === modal || e.target.classList.contains('modal-close')) {
            closeModal(); }});
    // Add escape key handler
    document.addEventListener('keydown', function escHandler(e) {
        if (e.key === 'Escape') { 
            closeModal();
            document.removeEventListener('keydown', escHandler); }});
    return modal;}
function closeModal() {
    const modal = $('customModal');
    if (modal) {
        modal.style.opacity = '0';
        setTimeout(() => {
            modal.remove();
            document.body.style.overflow = '';
        }, 300); }}
window.editBooking = (id) => showNotification('info', 'Modification', `Modification réservation #${id}`);
window.editClient = (id) => showNotification('info', 'Modification', `Modification client #${id}`);
window.deleteClient = (id) => {
    if (confirm('Supprimer ce client ?')) {
        const idx = demoData.clients.findIndex(c => c.id == id);
        if (idx !== -1) {
            const c = demoData.clients[idx];
            demoData.clients.splice(idx, 1);
            refreshUI('clients');
            showNotification('success', 'Suppression', `Client ${c.firstName} ${c.lastName} supprimé`);
        }}};
/* Add modal styles */
document.addEventListener('DOMContentLoaded', () => {
    const style = create('style');
    style.textContent = `.modal-overlay{position:fixed;inset:0;background:rgba(0,0,0,.7);display:flex;justify-content:center;align-items:center;z-index:1000;transition:opacity .3s}.modal{background:var(--card-bg);border-radius:16px;width:90%;max-width:500px;max-height:90vh;overflow-y:auto;box-shadow:0 20px 60px rgba(0,0,0,.3);animation:modalSlideIn .3s}@keyframes modalSlideIn{from{opacity:0;transform:translateY(-30px)}to{opacity:1;transform:translateY(0)}}.modal-header{display:flex;justify-content:space-between;align-items:center;padding:20px 30px;border-bottom:1px solid var(--border-color)}.modal-close{background:none;border:none;font-size:24px;cursor:pointer;color:var(--text-light);padding:0;width:30px;height:30px;display:flex;align-items:center;justify-content:center;border-radius:50%;transition:background .3s}.modal-close:hover{background:var(--border-color)}.modal-body{padding:30px}.form-group{margin-bottom:20px}.form-row{display:flex;gap:15px;margin-bottom:20px}.form-group label{display:block;margin-bottom:8px;font-weight:500;font-size:14px}.form-group input,.form-group select{width:100%;padding:12px 15px;border:1px solid var(--border-color);border-radius:8px;background:var(--input-bg,var(--card-bg));color:var(--text-color);font-size:14px;transition:all .3s}.form-group input:focus,.form-group select:focus{outline:none;border-color:var(--primary-color);box-shadow:0 0 0 3px rgba(78,84,200,.1)}.modal-footer{display:flex;justify-content:flex-end;gap:10px;padding:20px 30px;border-top:1px solid var(--border-color)}.btn-primary{background:var(--primary-color);color:#fff;border:none;padding:12px 24px;border-radius:8px;cursor:pointer;display:inline-flex;align-items:center;gap:8px;font-size:14px;transition:all .3s}.btn-primary:hover{background:#3a3fb8;transform:translateY(-1px)}.btn-secondary{background:var(--border-color);color:var(--text-color);border:none;padding:12px 24px;border-radius:8px;cursor:pointer;transition:all .3s}.sr-only{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0}`;
    document.head.appendChild(style);});