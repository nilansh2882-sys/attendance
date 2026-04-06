/* =========================================
   ATTENDIQ — SHARED APP MODULE (API VERSION)
   Connects to Flask Backend
   ========================================= */

const AttendIQ = (() => {
    // ==========================================
    // DEPLOYMENT CONFIGURATION
    // ==========================================
    // If you are deploying the frontend to Netlify, you MUST host the Python backend 
    // somewhere else (like Render, Heroku, or PythonAnywhere) and put that URL here:
    // Example: const PRODUCTION_BACKEND_URL = 'https://my-flask-app.onrender.com';
    const PRODUCTION_BACKEND_URL = 'https://attendance-backend-4gmb.onrender.com'; 
    
    // Auto-detect if we're on a local network (e.g. testing from a phone on WiFi: 192.168.x.x)
    const isLocalNetwork = window.location.hostname.includes('192.168.') || window.location.hostname.includes('10.0.');
    const isLocalhost = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';
    
    let API_URL;
    if (isLocalNetwork) {
        API_URL = `http://${window.location.hostname}:5000/api`;
    } else if (isLocalhost) {
        API_URL = 'http://localhost:5000/api';
    } else {
        // We are on Netlify or production!
        API_URL = `${PRODUCTION_BACKEND_URL}/api`;
    }
    const DEPARTMENTS = ['CSE', 'ECE', 'ME', 'CE', 'IT', 'EEE'];
    const SUBJECTS = ['Mathematics', 'Physics', 'Data Structures', 'DBMS', 'OS', 'Networks'];

    // ========== UTILS ==========
    async function apiRequest(endpoint, method = 'GET', data = null) {
        try {
            const options = {
                method,
                headers: { 'Content-Type': 'application/json' }
            };
            if (data) options.body = JSON.stringify(data);
            
            const response = await fetch(`${API_URL}${endpoint}`, options);
            if (!response.ok) {
                const error = await response.json().catch(() => ({}));
                throw new Error(error.message || error.error || 'API request failed');
            }
            return await response.json();
        } catch (error) {
            console.error('API Error:', error);
            return { success: false, error: true, message: error.message };
        }
    }

    // ========== AUTH ==========
    const Auth = {
        async register(userData) {
            const res = await apiRequest('/auth/register', 'POST', userData);
            if (res.success) {
                localStorage.setItem('attendiq_session', JSON.stringify(res.user));
            }
            return res;
        },

        async login(email, password) {
            const res = await apiRequest('/auth/login', 'POST', { email, password });
            if (res.success && res.user) {
                localStorage.setItem('attendiq_session', JSON.stringify(res.user));
            }
            return res;
        },

        logout() {
            localStorage.removeItem('attendiq_session');
            window.location.href = 'login.html';
        },

        getSession() {
            try { return JSON.parse(localStorage.getItem('attendiq_session')); }
            catch { return null; }
        },

        requireAuth(role) {
            const session = Auth.getSession();
            if (!session) { window.location.href = 'login.html'; return null; }
            if (role && session.role !== role) {
                window.location.href = session.role === 'teacher' ? 'teacher.html' : 'student.html';
                return null;
            }
            return session;
        }
    };

    // ========== ATTENDANCE ==========
    const Attendance = {
        async markBulkAttendance(entries, date, teacherId) {
            return await apiRequest('/attendance', 'POST', { entries, date, teacherId });
        },

        async getStudentAttendance(studentId) {
            return await apiRequest(`/attendance/student/${studentId}`);
        },

        async getDateAttendance(date) {
            return await apiRequest(`/attendance/date/${date}`);
        },

        async getAllStudentStats() {
            return await apiRequest('/attendance/all-stats');
        },

        async getAtRiskStudents(threshold = 75) {
            const stats = await this.getAllStudentStats();
            if (stats.error) return [];
            return stats.filter(s => s.percentage < threshold).sort((a,b) => a.percentage - b.percentage);
        },

        async getOverallStats() {
            return await apiRequest('/attendance/summary');
        },

        async getDepartmentStats() {
            return await apiRequest('/attendance/departments');
        }
    };

    // ========== NOTIFICATIONS ==========
    const Notifications = {
        async send(fromId, toId, message, type = 'warning') {
            return await apiRequest('/notifications', 'POST', { fromId, toId, message, type });
        },

        async sendToAtRisk(fromId, message) {
            return await apiRequest('/notifications', 'POST', { fromId, toId: 'all-risk', message, type: 'warning' });
        },

        async getForUser(userId) {
            return await apiRequest(`/notifications/user/${userId}`);
        },

        async getUnreadCount(userId) {
            const notifs = await this.getForUser(userId);
            if (notifs.error) return 0;
            return notifs.filter(n => !n.read).length;
        },

        async markAsRead(notifId) {
            return await apiRequest('/notifications/read', 'PUT', { id: notifId });
        },

        async markAllRead(userId) {
            return await apiRequest('/notifications/read', 'PUT', { userId: userId });
        },

        async getSentByUser(userId) {
            return await apiRequest(`/notifications/sent/${userId}`);
        },

        async getTotalSentCount(userId) {
            const notifs = await this.getSentByUser(userId);
            return notifs.error ? 0 : notifs.length;
        }
    };

    // ========== USERS ==========
    const Users = {
        async getStudents(dept = 'all') {
            return await apiRequest(`/students?department=${dept}`);
        }
    };
    
    // ========== ML PREDICTION ==========
    const ML = {
        async getStudentPrediction(studentId) {
            return await apiRequest(`/predict/student/${studentId}`);
        },
        
        async getAllPredictions() {
            return await apiRequest('/predict/all');
        }
    };

    return { Auth, Attendance, Notifications, Users, ML, DEPARTMENTS, SUBJECTS };
})();
