import React, { useState, useEffect } from 'react';
import { Users, Calendar, Shield, LogOut, Plus, CreditCard as Edit2, Download, Upload, CheckCircle, XCircle, Clock, MapPin, Tag, Camera, Award, UserCheck, BarChart3, Star, MessageSquare, Menu, X, TrendingUp, Activity, Eye, ThumbsUp, Image, FileText, Home, Settings } from 'lucide-react';

type User = {
  id: string;
  name: string;
  email: string;
  role: 'admin' | 'club' | 'student';
  clubName?: string;
  studentId?: string;
};

type Event = {
  id: string;
  title: string;
  description: string;
  category: string;
  date: string;
  startTime: string;
  endTime: string;
  venue: string;
  clubName: string;
  clubEmail: string;
  poster?: string;
  status: 'pending' | 'approved' | 'rejected';
  adminFeedback?: string;
  registeredStudents: string[];
  attendedStudents: string[];
  photos: string[];
  certificates: string[];
  feedback: EventFeedback[];
  averageRating: number;
};

type EventFeedback = {
  studentId: string;
  studentName: string;
  rating: number;
  comment: string;
  date: string;
};

type AuthState = {
  user: User | null;
  currentView: 'landing' | 'login' | 'dashboard';
  loginType: 'admin' | 'club' | 'student' | null;
};

const categories = [
  'Technical', 'Cultural', 'Sports', 'Academic', 'Workshop', 'Seminar', 'Community Service'
];

const mockEvents: Event[] = [
  {
    id: '1',
    title: 'Tech Innovation Summit 2024',
    description: 'Annual technology conference featuring industry leaders and cutting-edge innovations.',
    category: 'Technical',
    date: '2024-02-15',
    startTime: '09:00',
    endTime: '17:00',
    venue: 'Main Auditorium',
    clubName: 'Tech Club',
    clubEmail: 'tech@club.edu',
    status: 'approved',
    registeredStudents: ['std1', 'std2', 'std3'],
    attendedStudents: ['std1', 'std2'],
    photos: ['https://images.pexels.com/photos/1181533/pexels-photo-1181533.jpeg'],
    certificates: ['cert1.pdf'],
    feedback: [
      { studentId: 'std1', studentName: 'John Doe', rating: 5, comment: 'Excellent event!', date: '2024-02-16' },
      { studentId: 'std2', studentName: 'Jane Smith', rating: 4, comment: 'Very informative', date: '2024-02-16' }
    ],
    averageRating: 4.5
  },
  {
    id: '2',
    title: 'Blood Donation Drive',
    description: 'Community service initiative to collect blood donations for local hospitals.',
    category: 'Community Service',
    date: '2024-02-20',
    startTime: '10:00',
    endTime: '16:00',
    venue: 'Campus Health Center',
    clubName: 'Service Club',
    clubEmail: 'service@club.edu',
    status: 'pending',
    registeredStudents: [],
    attendedStudents: [],
    photos: [],
    certificates: [],
    feedback: [],
    averageRating: 0
  }
];

function App() {
  const [auth, setAuth] = useState<AuthState>({
    user: null,
    currentView: 'landing',
    loginType: null
  });
  const [events, setEvents] = useState<Event[]>(mockEvents);
  const [selectedEvent, setSelectedEvent] = useState<Event | null>(null);
  const [showEventForm, setShowEventForm] = useState(false);
  const [showEditForm, setShowEditForm] = useState(false);
  const [currentPage, setCurrentPage] = useState('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const login = (userData: User) => {
    setAuth({
      user: userData,
      currentView: 'dashboard',
      loginType: null
    });
  };

  const logout = () => {
    setAuth({
      user: null,
      currentView: 'landing',
      loginType: null
    });
    setSelectedEvent(null);
    setShowEventForm(false);
    setShowEditForm(false);
    setCurrentPage('dashboard');
  };

  const approveEvent = (eventId: string) => {
    setEvents(events.map(event => 
      event.id === eventId ? { ...event, status: 'approved' as const } : event
    ));
  };

  const rejectEvent = (eventId: string, feedback: string) => {
    setEvents(events.map(event => 
      event.id === eventId ? { ...event, status: 'rejected' as const, adminFeedback: feedback } : event
    ));
  };

  const updateEvent = (updatedEvent: Event) => {
    setEvents(events.map(event => 
      event.id === updatedEvent.id ? updatedEvent : event
    ));
    setShowEditForm(false);
  };

  const registerForEvent = (eventId: string, studentId: string) => {
    setEvents(events.map(event => 
      event.id === eventId 
        ? { ...event, registeredStudents: [...event.registeredStudents, studentId] }
        : event
    ));
  };

  const markAttendance = (eventId: string, studentId: string) => {
    setEvents(events.map(event => 
      event.id === eventId 
        ? { ...event, attendedStudents: [...event.attendedStudents, studentId] }
        : event
    ));
  };

  const addFeedback = (eventId: string, feedback: EventFeedback) => {
    setEvents(events.map(event => {
      if (event.id === eventId) {
        const newFeedback = [...event.feedback, feedback];
        const averageRating = newFeedback.reduce((sum, f) => sum + f.rating, 0) / newFeedback.length;
        return { ...event, feedback: newFeedback, averageRating };
      }
      return event;
    }));
  };

  if (auth.currentView === 'landing') {
    return <LandingPage onRoleSelect={(role) => setAuth({ ...auth, currentView: 'login', loginType: role })} />;
  }

  if (auth.currentView === 'login') {
    return (
      <LoginPage 
        userType={auth.loginType!} 
        onLogin={login} 
        onBack={() => setAuth({ ...auth, currentView: 'landing', loginType: null })}
      />
    );
  }

  if (auth.user?.role === 'admin') {
    return (
      <AdminDashboard 
        user={auth.user}
        events={events}
        onLogout={logout}
        onApprove={approveEvent}
        onReject={rejectEvent}
        onEdit={(event) => {
          setSelectedEvent(event);
          setShowEditForm(true);
        }}
        showEditForm={showEditForm}
        selectedEvent={selectedEvent}
        onUpdateEvent={updateEvent}
        onCloseEdit={() => setShowEditForm(false)}
        currentPage={currentPage}
        setCurrentPage={setCurrentPage}
        sidebarOpen={sidebarOpen}
        setSidebarOpen={setSidebarOpen}
      />
    );
  }

  if (auth.user?.role === 'club') {
    return (
      <ClubDashboard 
        user={auth.user}
        events={events.filter(e => e.clubEmail === auth.user?.email)}
        onLogout={logout}
        onCreateEvent={(event) => setEvents([...events, event])}
        showEventForm={showEventForm}
        onShowEventForm={() => setShowEventForm(true)}
        onCloseEventForm={() => setShowEventForm(false)}
        onMarkAttendance={markAttendance}
        currentPage={currentPage}
        setCurrentPage={setCurrentPage}
        sidebarOpen={sidebarOpen}
        setSidebarOpen={setSidebarOpen}
        onUpdateEvent={updateEvent}
      />
    );
  }

  if (auth.user?.role === 'student') {
    return (
      <StudentDashboard 
        user={auth.user}
        events={events.filter(e => e.status === 'approved')}
        onLogout={logout}
        onRegister={registerForEvent}
        onAddFeedback={addFeedback}
        currentPage={currentPage}
        setCurrentPage={setCurrentPage}
        sidebarOpen={sidebarOpen}
        setSidebarOpen={setSidebarOpen}
      />
    );
  }

  return null;
}

function LandingPage({ onRoleSelect }: { onRoleSelect: (role: 'admin' | 'club' | 'student') => void }) {
  return (
    <div className="min-h-screen bg-gradient-to-br from-red-900 via-red-800 to-red-700">
      <div className="container mx-auto px-4 py-16">
        <div className="text-center mb-16">
          <h1 className="text-6xl font-bold text-white mb-4 tracking-tight">
            Campus<span className="text-red-200">Connect</span>
          </h1>
          <p className="text-xl text-red-100 max-w-2xl mx-auto leading-relaxed">
            Your comprehensive event management and participation tracking platform. 
            Connect, engage, and participate in campus activities seamlessly.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-8 max-w-4xl mx-auto">
          <RoleCard
            icon={<Shield size={48} />}
            title="Admin Panel"
            description="Manage event approvals, oversee campus activities, and maintain platform integrity"
            onClick={() => onRoleSelect('admin')}
          />
          <RoleCard
            icon={<Users size={48} />}
            title="Club Dashboard"
            description="Create events, track participation, manage registrations, and engage with students"
            onClick={() => onRoleSelect('club')}
          />
          <RoleCard
            icon={<Calendar size={48} />}
            title="Student Portal"
            description="Discover events, register for activities, download certificates, and stay connected"
            onClick={() => onRoleSelect('student')}
          />
        </div>
      </div>
    </div>
  );
}

function RoleCard({ icon, title, description, onClick }: {
  icon: React.ReactNode;
  title: string;
  description: string;
  onClick: () => void;
}) {
  return (
    <div 
      onClick={onClick}
      className="bg-white/10 backdrop-blur-lg rounded-2xl p-8 text-center cursor-pointer transform transition-all duration-300 hover:scale-105 hover:bg-white/20 border border-white/20 hover:shadow-2xl"
    >
      <div className="text-red-100 mb-6 flex justify-center transform transition-transform duration-300 hover:scale-110">{icon}</div>
      <h3 className="text-2xl font-semibold text-white mb-4">{title}</h3>
      <p className="text-red-100 leading-relaxed">{description}</p>
    </div>
  );
}

function LoginPage({ userType, onLogin, onBack }: {
  userType: 'admin' | 'club' | 'student';
  onLogin: (user: User) => void;
  onBack: () => void;
}) {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    clubName: '',
    studentId: ''
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const userData: User = {
      id: Math.random().toString(),
      name: userType === 'club' ? formData.clubName : formData.name,
      email: formData.email,
      role: userType,
      ...(userType === 'club' && { clubName: formData.clubName }),
      ...(userType === 'student' && { studentId: formData.studentId })
    };

    onLogin(userData);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-red-900 via-red-800 to-red-700 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl p-8 w-full max-w-md shadow-2xl transform transition-all duration-300 hover:scale-105">
        <button
          onClick={onBack}
          className="mb-6 text-red-600 hover:text-red-800 transition-colors transform hover:scale-105"
        >
          ← Back to Home
        </button>
        
        <div className="text-center mb-8">
          <h2 className="text-3xl font-bold text-gray-800 mb-2">
            {userType === 'admin' ? 'Admin' : userType === 'club' ? 'Club' : 'Student'} Login
          </h2>
          <p className="text-gray-600">Access your CampusConnect dashboard</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {userType === 'admin' && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Full Name</label>
              <input
                type="text"
                required
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500 transition-all duration-300"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              />
            </div>
          )}

          {userType === 'club' && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Club Name</label>
              <input
                type="text"
                required
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500 transition-all duration-300"
                value={formData.clubName}
                onChange={(e) => setFormData({ ...formData, clubName: e.target.value })}
              />
            </div>
          )}

          {userType === 'student' && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Full Name</label>
              <input
                type="text"
                required
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500 transition-all duration-300"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              />
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Email</label>
            <input
              type="email"
              required
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500 transition-all duration-300"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
            />
          </div>

          {userType === 'student' && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Student ID</label>
              <input
                type="text"
                required
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500 transition-all duration-300"
                value={formData.studentId}
                onChange={(e) => setFormData({ ...formData, studentId: e.target.value })}
              />
            </div>
          )}

          <button
            type="submit"
            className="w-full bg-red-600 text-white py-3 rounded-lg font-semibold hover:bg-red-700 transition-all duration-300 transform hover:scale-[1.02] hover:shadow-lg"
          >
            Sign In
          </button>
        </form>
      </div>
    </div>
  );
}

function Sidebar({ user, currentPage, setCurrentPage, sidebarOpen, setSidebarOpen, onLogout }: {
  user: User;
  currentPage: string;
  setCurrentPage: (page: string) => void;
  sidebarOpen: boolean;
  setSidebarOpen: (open: boolean) => void;
  onLogout: () => void;
}) {
  const getMenuItems = () => {
    const baseItems = [
      { id: 'dashboard', label: 'Dashboard', icon: <Home size={20} /> },
      { id: 'analytics', label: 'Analytics', icon: <BarChart3 size={20} /> },
    ];

    if (user.role === 'admin') {
      return [
        ...baseItems,
        { id: 'events', label: 'Event Management', icon: <Calendar size={20} /> },
        { id: 'feedback', label: 'Feedback Review', icon: <MessageSquare size={20} /> },
      ];
    } else if (user.role === 'club') {
      return [
        ...baseItems,
        { id: 'events', label: 'My Events', icon: <Calendar size={20} /> },
        { id: 'attendance', label: 'Attendance', icon: <UserCheck size={20} /> },
      ];
    } else {
      return [
        ...baseItems,
        { id: 'events', label: 'Available Events', icon: <Calendar size={20} /> },
        { id: 'registered', label: 'My Events', icon: <Users size={20} /> },
      ];
    }
  };

  return (
    <>
      {sidebarOpen && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}
      <div className={`fixed left-0 top-0 h-full bg-red-900 text-white z-50 transition-transform duration-300 ${
        sidebarOpen ? 'translate-x-0' : '-translate-x-full'
      } w-64 lg:translate-x-0 lg:static lg:z-auto`}>
        <div className="p-6 border-b border-red-800">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold">CampusConnect</h2>
            <button
              onClick={() => setSidebarOpen(false)}
              className="lg:hidden text-red-200 hover:text-white"
            >
              <X size={20} />
            </button>
          </div>
          <p className="text-red-200 text-sm mt-1">
            {user.role === 'club' ? user.clubName : user.name}
          </p>
        </div>

        <nav className="p-4">
          <ul className="space-y-2">
            {getMenuItems().map((item) => (
              <li key={item.id}>
                <button
                  onClick={() => {
                    setCurrentPage(item.id);
                    setSidebarOpen(false);
                  }}
                  className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-all duration-200 ${
                    currentPage === item.id
                      ? 'bg-red-800 text-white shadow-lg'
                      : 'text-red-200 hover:bg-red-800 hover:text-white'
                  }`}
                >
                  {item.icon}
                  <span>{item.label}</span>
                </button>
              </li>
            ))}
          </ul>
        </nav>

        <div className="absolute bottom-4 left-4 right-4">
          <button
            onClick={onLogout}
            className="w-full flex items-center space-x-3 px-4 py-3 text-red-200 hover:bg-red-800 hover:text-white rounded-lg transition-all duration-200"
          >
            <LogOut size={20} />
            <span>Logout</span>
          </button>
        </div>
      </div>
    </>
  );
}

function AdminDashboard({ 
  user, events, onLogout, onApprove, onReject, onEdit, showEditForm, selectedEvent, onUpdateEvent, onCloseEdit,
  currentPage, setCurrentPage, sidebarOpen, setSidebarOpen
}: {
  user: User;
  events: Event[];
  onLogout: () => void;
  onApprove: (id: string) => void;
  onReject: (id: string, feedback: string) => void;
  onEdit: (event: Event) => void;
  showEditForm: boolean;
  selectedEvent: Event | null;
  onUpdateEvent: (event: Event) => void;
  onCloseEdit: () => void;
  currentPage: string;
  setCurrentPage: (page: string) => void;
  sidebarOpen: boolean;
  setSidebarOpen: (open: boolean) => void;
}) {
  const [feedback, setFeedback] = useState('');
  const [rejectingId, setRejectingId] = useState<string | null>(null);

  const handleReject = (eventId: string) => {
    onReject(eventId, feedback);
    setFeedback('');
    setRejectingId(null);
  };

  const pendingEvents = events.filter(e => e.status === 'pending');
  const approvedEvents = events.filter(e => e.status === 'approved');
  const rejectedEvents = events.filter(e => e.status === 'rejected');

  const renderContent = () => {
    switch (currentPage) {
      case 'analytics':
        return <AdminAnalytics events={events} />;
      case 'feedback':
        return <AdminFeedbackReview events={events} />;
      case 'events':
        return (
          <div className="space-y-6">
            <EventSection 
              title="Pending Events" 
              events={pendingEvents}
              onApprove={onApprove}
              onReject={(id) => setRejectingId(id)}
              onEdit={onEdit}
              rejectingId={rejectingId}
              feedback={feedback}
              setFeedback={setFeedback}
              handleReject={handleReject}
              cancelReject={() => setRejectingId(null)}
            />
            
            <EventSection 
              title="Approved Events" 
              events={approvedEvents}
              onEdit={onEdit}
              onReject={(id) => setRejectingId(id)}
              showStatus={false}
              canReject={true}
              rejectingId={rejectingId}
              feedback={feedback}
              setFeedback={setFeedback}
              handleReject={handleReject}
              cancelReject={() => setRejectingId(null)}
            />
            
            <EventSection 
              title="Rejected Events" 
              events={rejectedEvents}
              onEdit={onEdit}
              showStatus={false}
            />
          </div>
        );
      default:
        return (
          <div className="space-y-6">
            <div className="grid md:grid-cols-3 gap-6">
              <StatCard title="Pending Approval" value={pendingEvents.length} icon={<Clock />} color="yellow" />
              <StatCard title="Approved Events" value={approvedEvents.length} icon={<CheckCircle />} color="green" />
              <StatCard title="Rejected Events" value={rejectedEvents.length} icon={<XCircle />} color="red" />
            </div>
            <AdminOverview events={events} />
          </div>
        );
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex">
      <Sidebar 
        user={user}
        currentPage={currentPage}
        setCurrentPage={setCurrentPage}
        sidebarOpen={sidebarOpen}
        setSidebarOpen={setSidebarOpen}
        onLogout={onLogout}
      />

      <div className="flex-1 lg:ml-0">
        <header className="bg-white shadow-sm border-b p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <button
                onClick={() => setSidebarOpen(true)}
                className="lg:hidden text-gray-600 hover:text-gray-800"
              >
                <Menu size={24} />
              </button>
              <h1 className="text-2xl font-bold text-gray-800">Admin Dashboard</h1>
            </div>
          </div>
        </header>

        <main className="p-6">
          {renderContent()}
        </main>
      </div>

      {showEditForm && selectedEvent && (
        <EventEditModal 
          event={selectedEvent}
          onUpdate={onUpdateEvent}
          onClose={onCloseEdit}
        />
      )}
    </div>
  );
}

function AdminOverview({ events }: { events: Event[] }) {
  const totalEvents = events.length;
  const totalRegistrations = events.reduce((sum, event) => sum + event.registeredStudents.length, 0);
  const totalAttendance = events.reduce((sum, event) => sum + event.attendedStudents.length, 0);
  const averageRating = events.filter(e => e.averageRating > 0).reduce((sum, event) => sum + event.averageRating, 0) / events.filter(e => e.averageRating > 0).length || 0;

  return (
    <div className="bg-white rounded-xl p-6 shadow-lg">
      <h3 className="text-xl font-semibold mb-6 text-gray-800">Platform Overview</h3>
      <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="text-center p-4 bg-blue-50 rounded-lg">
          <div className="text-3xl font-bold text-blue-600">{totalEvents}</div>
          <div className="text-sm text-blue-800">Total Events</div>
        </div>
        <div className="text-center p-4 bg-green-50 rounded-lg">
          <div className="text-3xl font-bold text-green-600">{totalRegistrations}</div>
          <div className="text-sm text-green-800">Total Registrations</div>
        </div>
        <div className="text-center p-4 bg-purple-50 rounded-lg">
          <div className="text-3xl font-bold text-purple-600">{totalAttendance}</div>
          <div className="text-sm text-purple-800">Total Attendance</div>
        </div>
        <div className="text-center p-4 bg-yellow-50 rounded-lg">
          <div className="text-3xl font-bold text-yellow-600">{averageRating.toFixed(1)}</div>
          <div className="text-sm text-yellow-800">Average Rating</div>
        </div>
      </div>
    </div>
  );
}

function AdminAnalytics({ events }: { events: Event[] }) {
  const categoryData = categories.map(cat => ({
    category: cat,
    count: events.filter(e => e.category === cat).length,
    attendance: events.filter(e => e.category === cat).reduce((sum, e) => sum + e.attendedStudents.length, 0)
  }));

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-xl p-6 shadow-lg">
        <h3 className="text-xl font-semibold mb-6 text-gray-800">Event Analytics</h3>
        <div className="grid md:grid-cols-2 gap-6">
          <div>
            <h4 className="font-medium mb-4">Events by Category</h4>
            <div className="space-y-3">
              {categoryData.map(item => (
                <div key={item.category} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <span className="font-medium">{item.category}</span>
                  <div className="flex space-x-4">
                    <span className="text-blue-600">{item.count} events</span>
                    <span className="text-green-600">{item.attendance} attended</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div>
            <h4 className="font-medium mb-4">Monthly Overview</h4>
            <div className="space-y-3">
              <div className="p-4 bg-blue-50 rounded-lg">
                <div className="text-2xl font-bold text-blue-600">
                  {events.filter(e => e.date.includes('2024-02')).length}
                </div>
                <div className="text-sm text-blue-800">February Events</div>
              </div>
              <div className="p-4 bg-green-50 rounded-lg">
                <div className="text-2xl font-bold text-green-600">
                  {events.filter(e => e.date.includes('2024-02')).reduce((sum, e) => sum + e.registeredStudents.length, 0)}
                </div>
                <div className="text-sm text-green-800">February Registrations</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function AdminFeedbackReview({ events }: { events: Event[] }) {
  const eventsWithFeedback = events.filter(e => e.feedback.length > 0);

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-xl p-6 shadow-lg">
        <h3 className="text-xl font-semibold mb-6 text-gray-800">Student Feedback Review</h3>
        {eventsWithFeedback.length === 0 ? (
          <p className="text-gray-500 text-center py-8">No feedback available yet</p>
        ) : (
          <div className="space-y-6">
            {eventsWithFeedback.map(event => (
              <div key={event.id} className="border border-gray-200 rounded-lg p-4">
                <div className="flex justify-between items-start mb-4">
                  <h4 className="font-semibold text-lg">{event.title}</h4>
                  <div className="flex items-center space-x-2">
                    <Star className="text-yellow-500" size={16} />
                    <span className="font-medium">{event.averageRating.toFixed(1)}</span>
                  </div>
                </div>
                <div className="space-y-3">
                  {event.feedback.map((feedback, index) => (
                    <div key={index} className="bg-gray-50 p-3 rounded-lg">
                      <div className="flex justify-between items-start mb-2">
                        <span className="font-medium">{feedback.studentName}</span>
                        <div className="flex items-center space-x-1">
                          {[...Array(5)].map((_, i) => (
                            <Star
                              key={i}
                              size={14}
                              className={i < feedback.rating ? 'text-yellow-500 fill-current' : 'text-gray-300'}
                            />
                          ))}
                        </div>
                      </div>
                      <p className="text-gray-600 text-sm">{feedback.comment}</p>
                      <p className="text-xs text-gray-400 mt-1">{feedback.date}</p>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function EventSection({ 
  title, events, onApprove, onReject, onEdit, rejectingId, feedback, setFeedback, handleReject, cancelReject, 
  showStatus = true, canReject = false 
}: any) {
  return (
    <div className="bg-white rounded-xl p-6 shadow-lg">
      <h3 className="text-xl font-semibold mb-4 text-gray-800">{title}</h3>
      {events.length === 0 ? (
        <p className="text-gray-500 text-center py-8">No events to display</p>
      ) : (
        <div className="space-y-4">
          {events.map((event: Event) => (
            <EventCard 
              key={event.id} 
              event={event} 
              onApprove={onApprove}
              onReject={onReject}
              onEdit={onEdit}
              showActions={showStatus}
              canReject={canReject}
              rejectingId={rejectingId}
              feedback={feedback}
              setFeedback={setFeedback}
              handleReject={handleReject}
              cancelReject={cancelReject}
            />
          ))}
        </div>
      )}
    </div>
  );
}

function EventCard({ 
  event, onApprove, onReject, onEdit, showActions, canReject, rejectingId, feedback, setFeedback, handleReject, cancelReject 
}: any) {
  const isRejecting = rejectingId === event.id;

  return (
    <div className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
      <div className="flex justify-between items-start mb-2">
        <h4 className="font-semibold text-lg text-gray-800">{event.title}</h4>
        <div className="flex space-x-2">
          <button
            onClick={() => onEdit(event)}
            className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
          >
            <Edit2 size={16} />
          </button>
        </div>
      </div>
      
      <p className="text-gray-600 mb-3">{event.description}</p>
      
      <div className="flex flex-wrap gap-4 text-sm text-gray-500 mb-3">
        <div className="flex items-center space-x-1">
          <Tag size={14} />
          <span>{event.category}</span>
        </div>
        <div className="flex items-center space-x-1">
          <Calendar size={14} />
          <span>{event.date}</span>
        </div>
        <div className="flex items-center space-x-1">
          <Clock size={14} />
          <span>{event.startTime} - {event.endTime}</span>
        </div>
        <div className="flex items-center space-x-1">
          <MapPin size={14} />
          <span>{event.venue}</span>
        </div>
      </div>

      <p className="text-sm text-gray-600 mb-3">
        <strong>Club:</strong> {event.clubName} ({event.clubEmail})
      </p>

      {event.status === 'rejected' && event.adminFeedback && (
        <div className="bg-red-50 border border-red-200 rounded p-3 mb-3">
          <p className="text-sm text-red-800">
            <strong>Rejection Reason:</strong> {event.adminFeedback}
          </p>
        </div>
      )}

      {(showActions || canReject) && (
        <div className="flex space-x-2 mt-4">
          {!isRejecting ? (
            <>
              {showActions && (
                <button
                  onClick={() => onApprove(event.id)}
                  className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors flex items-center space-x-1"
                >
                  <CheckCircle size={16} />
                  <span>Approve</span>
                </button>
              )}
              <button
                onClick={() => onReject(event.id)}
                className="bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 transition-colors flex items-center space-x-1"
              >
                <XCircle size={16} />
                <span>{event.status === 'approved' ? 'Revoke' : 'Reject'}</span>
              </button>
            </>
          ) : (
            <div className="w-full">
              <textarea
                placeholder="Provide feedback for rejection..."
                className="w-full p-3 border border-gray-300 rounded-lg mb-2 resize-none"
                rows={3}
                value={feedback}
                onChange={(e) => setFeedback(e.target.value)}
              />
              <div className="flex space-x-2">
                <button
                  onClick={() => handleReject(event.id)}
                  className="bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 transition-colors"
                  disabled={!feedback.trim()}
                >
                  Submit {event.status === 'approved' ? 'Revocation' : 'Rejection'}
                </button>
                <button
                  onClick={cancelReject}
                  className="bg-gray-500 text-white px-4 py-2 rounded-lg hover:bg-gray-600 transition-colors"
                >
                  Cancel
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function StatCard({ title, value, icon, color }: {
  title: string;
  value: number;
  icon: React.ReactNode;
  color: 'yellow' | 'green' | 'red';
}) {
  const colorClasses = {
    yellow: 'bg-yellow-50 text-yellow-600 border-yellow-200',
    green: 'bg-green-50 text-green-600 border-green-200',
    red: 'bg-red-50 text-red-600 border-red-200'
  };

  return (
    <div className={`${colorClasses[color]} border p-6 rounded-xl hover:shadow-lg transition-shadow`}>
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium opacity-75">{title}</p>
          <p className="text-3xl font-bold">{value}</p>
        </div>
        <div className="opacity-75">{icon}</div>
      </div>
    </div>
  );
}

function ClubDashboard({ 
  user, events, onLogout, onCreateEvent, showEventForm, onShowEventForm, onCloseEventForm, onMarkAttendance,
  currentPage, setCurrentPage, sidebarOpen, setSidebarOpen, onUpdateEvent
}: {
  user: User;
  events: Event[];
  onLogout: () => void;
  onCreateEvent: (event: Event) => void;
  showEventForm: boolean;
  onShowEventForm: () => void;
  onCloseEventForm: () => void;
  onMarkAttendance: (eventId: string, studentId: string) => void;
  currentPage: string;
  setCurrentPage: (page: string) => void;
  sidebarOpen: boolean;
  setSidebarOpen: (open: boolean) => void;
  onUpdateEvent: (event: Event) => void;
}) {
  const renderContent = () => {
    switch (currentPage) {
      case 'analytics':
        return <ClubAnalytics events={events} />;
      case 'attendance':
        return <ClubAttendance events={events} onMarkAttendance={onMarkAttendance} />;
      case 'events':
        return (
          <div className="bg-white rounded-xl p-6 shadow-lg">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-xl font-semibold text-gray-800">My Events</h3>
              <button
                onClick={onShowEventForm}
                className="flex items-center space-x-2 bg-red-600 px-4 py-2 rounded-lg hover:bg-red-700 transition-colors text-white"
              >
                <Plus size={20} />
                <span>Create Event</span>
              </button>
            </div>
            {events.length === 0 ? (
              <div className="text-center py-12">
                <Calendar size={64} className="mx-auto text-gray-400 mb-4" />
                <p className="text-gray-500 text-lg mb-4">No events created yet</p>
                <button
                  onClick={onShowEventForm}
                  className="bg-red-600 text-white px-6 py-3 rounded-lg hover:bg-red-700 transition-colors"
                >
                  Create Your First Event
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                {events.map(event => (
                  <ClubEventCard 
                    key={event.id} 
                    event={event} 
                    onMarkAttendance={onMarkAttendance}
                    onUpdateEvent={onUpdateEvent}
                  />
                ))}
              </div>
            )}
          </div>
        );
      default:
        return (
          <div className="space-y-6">
            <div className="grid md:grid-cols-3 gap-6">
              <StatCard 
                title="Total Events" 
                value={events.length} 
                icon={<Calendar />} 
                color="green" 
              />
              <StatCard 
                title="Pending Approval" 
                value={events.filter(e => e.status === 'pending').length} 
                icon={<Clock />} 
                color="yellow" 
              />
              <StatCard 
                title="Active Events" 
                value={events.filter(e => e.status === 'approved').length} 
                icon={<CheckCircle />} 
                color="green" 
              />
            </div>
            <ClubOverview events={events} />
          </div>
        );
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex">
      <Sidebar 
        user={user}
        currentPage={currentPage}
        setCurrentPage={setCurrentPage}
        sidebarOpen={sidebarOpen}
        setSidebarOpen={setSidebarOpen}
        onLogout={onLogout}
      />

      <div className="flex-1 lg:ml-0">
        <header className="bg-white shadow-sm border-b p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <button
                onClick={() => setSidebarOpen(true)}
                className="lg:hidden text-gray-600 hover:text-gray-800"
              >
                <Menu size={24} />
              </button>
              <h1 className="text-2xl font-bold text-gray-800">Club Dashboard</h1>
            </div>
          </div>
        </header>

        <main className="p-6">
          {renderContent()}
        </main>
      </div>

      {showEventForm && (
        <EventFormModal 
          onSubmit={onCreateEvent}
          onClose={onCloseEventForm}
          clubName={user.clubName!}
          clubEmail={user.email}
        />
      )}
    </div>
  );
}

function ClubOverview({ events }: { events: Event[] }) {
  const totalRegistrations = events.reduce((sum, event) => sum + event.registeredStudents.length, 0);
  const totalAttendance = events.reduce((sum, event) => sum + event.attendedStudents.length, 0);
  const averageRating = events.filter(e => e.averageRating > 0).reduce((sum, event) => sum + event.averageRating, 0) / events.filter(e => e.averageRating > 0).length || 0;

  return (
    <div className="bg-white rounded-xl p-6 shadow-lg">
      <h3 className="text-xl font-semibold mb-6 text-gray-800">Club Overview</h3>
      <div className="grid md:grid-cols-3 gap-6">
        <div className="text-center p-4 bg-blue-50 rounded-lg">
          <div className="text-3xl font-bold text-blue-600">{totalRegistrations}</div>
          <div className="text-sm text-blue-800">Total Registrations</div>
        </div>
        <div className="text-center p-4 bg-green-50 rounded-lg">
          <div className="text-3xl font-bold text-green-600">{totalAttendance}</div>
          <div className="text-sm text-green-800">Total Attendance</div>
        </div>
        <div className="text-center p-4 bg-yellow-50 rounded-lg">
          <div className="text-3xl font-bold text-yellow-600">{averageRating.toFixed(1)}</div>
          <div className="text-sm text-yellow-800">Average Rating</div>
        </div>
      </div>
    </div>
  );
}

function ClubAnalytics({ events }: { events: Event[] }) {
  return (
    <div className="space-y-6">
      <div className="bg-white rounded-xl p-6 shadow-lg">
        <h3 className="text-xl font-semibold mb-6 text-gray-800">Event Performance</h3>
        <div className="space-y-4">
          {events.map(event => (
            <div key={event.id} className="border border-gray-200 rounded-lg p-4">
              <div className="flex justify-between items-start mb-2">
                <h4 className="font-semibold">{event.title}</h4>
                <span className={`px-2 py-1 rounded text-sm ${
                  event.status === 'approved' ? 'bg-green-100 text-green-800' :
                  event.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                  'bg-red-100 text-red-800'
                }`}>
                  {event.status}
                </span>
              </div>
              <div className="grid md:grid-cols-4 gap-4 text-sm">
                <div>
                  <span className="text-gray-500">Registered:</span>
                  <div className="font-semibold text-blue-600">{event.registeredStudents.length}</div>
                </div>
                <div>
                  <span className="text-gray-500">Attended:</span>
                  <div className="font-semibold text-green-600">{event.attendedStudents.length}</div>
                </div>
                <div>
                  <span className="text-gray-500">Attendance Rate:</span>
                  <div className="font-semibold text-purple-600">
                    {event.registeredStudents.length > 0 
                      ? Math.round((event.attendedStudents.length / event.registeredStudents.length) * 100)
                      : 0}%
                  </div>
                </div>
                <div>
                  <span className="text-gray-500">Rating:</span>
                  <div className="font-semibold text-yellow-600">
                    {event.averageRating > 0 ? event.averageRating.toFixed(1) : 'N/A'}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function ClubAttendance({ events, onMarkAttendance }: { 
  events: Event[]; 
  onMarkAttendance: (eventId: string, studentId: string) => void; 
}) {
  const [selectedEvent, setSelectedEvent] = useState<string>('');
  const [studentId, setStudentId] = useState('');

  const approvedEvents = events.filter(e => e.status === 'approved');

  const handleMarkAttendance = () => {
    if (selectedEvent && studentId.trim()) {
      onMarkAttendance(selectedEvent, studentId.trim());
      setStudentId('');
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-xl p-6 shadow-lg">
        <h3 className="text-xl font-semibold mb-6 text-gray-800">Mark Attendance</h3>
        <div className="grid md:grid-cols-3 gap-4 mb-6">
          <select
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500"
            value={selectedEvent}
            onChange={(e) => setSelectedEvent(e.target.value)}
          >
            <option value="">Select Event</option>
            {approvedEvents.map(event => (
              <option key={event.id} value={event.id}>{event.title}</option>
            ))}
          </select>
          <input
            type="text"
            placeholder="Enter Student ID"
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500"
            value={studentId}
            onChange={(e) => setStudentId(e.target.value)}
          />
          <button
            onClick={handleMarkAttendance}
            className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors"
            disabled={!selectedEvent || !studentId.trim()}
          >
            Mark Present
          </button>
        </div>

        <div className="space-y-4">
          {approvedEvents.map(event => (
            <div key={event.id} className="border border-gray-200 rounded-lg p-4">
              <h4 className="font-semibold mb-2">{event.title}</h4>
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <h5 className="font-medium text-sm text-gray-600 mb-2">Registered Students ({event.registeredStudents.length})</h5>
                  <div className="flex flex-wrap gap-2">
                    {event.registeredStudents.map((id, index) => (
                      <span key={index} className="bg-blue-100 text-blue-800 px-2 py-1 rounded text-sm">
                        {id}
                      </span>
                    ))}
                  </div>
                </div>
                <div>
                  <h5 className="font-medium text-sm text-gray-600 mb-2">Attended Students ({event.attendedStudents.length})</h5>
                  <div className="flex flex-wrap gap-2">
                    {event.attendedStudents.map((id, index) => (
                      <span key={index} className="bg-green-100 text-green-800 px-2 py-1 rounded text-sm">
                        {id}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function ClubEventCard({ event, onMarkAttendance, onUpdateEvent }: { 
  event: Event; 
  onMarkAttendance: (eventId: string, studentId: string) => void;
  onUpdateEvent: (event: Event) => void;
}) {
  const [showAttendance, setShowAttendance] = useState(false);
  const [studentId, setStudentId] = useState('');
  const [showMediaUpload, setShowMediaUpload] = useState(false);

  const statusColors = {
    pending: 'bg-yellow-100 text-yellow-800 border-yellow-200',
    approved: 'bg-green-100 text-green-800 border-green-200',
    rejected: 'bg-red-100 text-red-800 border-red-200'
  };

  const handleMarkAttendance = () => {
    if (studentId.trim()) {
      onMarkAttendance(event.id, studentId.trim());
      setStudentId('');
    }
  };

  const handleMediaUpload = (type: 'photos' | 'certificates') => {
    // Simulate file upload
    const newItem = type === 'photos' 
      ? 'https://images.pexels.com/photos/1181533/pexels-photo-1181533.jpeg'
      : 'certificate_' + Date.now() + '.pdf';
    
    const updatedEvent = {
      ...event,
      [type]: [...event[type], newItem]
    };
    onUpdateEvent(updatedEvent);
  };

  return (
    <div className="border border-gray-200 rounded-lg p-6 hover:shadow-md transition-shadow">
      <div className="flex justify-between items-start mb-4">
        <h4 className="font-semibold text-lg text-gray-800">{event.title}</h4>
        <span className={`px-3 py-1 rounded-full text-sm font-medium border ${statusColors[event.status]}`}>
          {event.status.charAt(0).toUpperCase() + event.status.slice(1)}
        </span>
      </div>

      <p className="text-gray-600 mb-4">{event.description}</p>

      <div className="grid md:grid-cols-2 gap-4 text-sm text-gray-600 mb-4">
        <div className="flex items-center space-x-2">
          <Tag size={16} />
          <span>{event.category}</span>
        </div>
        <div className="flex items-center space-x-2">
          <Calendar size={16} />
          <span>{event.date}</span>
        </div>
        <div className="flex items-center space-x-2">
          <Clock size={16} />
          <span>{event.startTime} - {event.endTime}</span>
        </div>
        <div className="flex items-center space-x-2">
          <MapPin size={16} />
          <span>{event.venue}</span>
        </div>
      </div>

      <div className="flex items-center justify-between mb-4">
        <div className="text-sm text-gray-600">
          <strong>Registered:</strong> {event.registeredStudents.length} | 
          <strong> Attended:</strong> {event.attendedStudents.length}
          {event.averageRating > 0 && (
            <span> | <strong>Rating:</strong> {event.averageRating.toFixed(1)}/5</span>
          )}
        </div>
        {event.status === 'approved' && (
          <button
            onClick={() => setShowAttendance(!showAttendance)}
            className="flex items-center space-x-2 bg-blue-600 text-white px-3 py-1 rounded text-sm hover:bg-blue-700 transition-colors"
          >
            <UserCheck size={16} />
            <span>Mark Attendance</span>
          </button>
        )}
      </div>

      {showAttendance && (
        <div className="mt-4 p-4 bg-gray-50 rounded-lg">
          <h5 className="font-medium mb-3">Mark Student Attendance</h5>
          <div className="flex space-x-2">
            <input
              type="text"
              placeholder="Enter Student ID"
              className="flex-1 px-3 py-2 border border-gray-300 rounded-lg"
              value={studentId}
              onChange={(e) => setStudentId(e.target.value)}
            />
            <button
              onClick={handleMarkAttendance}
              className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors"
              disabled={!studentId.trim()}
            >
              Mark Present
            </button>
          </div>
          {event.attendedStudents.length > 0 && (
            <div className="mt-3">
              <p className="text-sm text-gray-600 mb-2">Attended Students:</p>
              <div className="flex flex-wrap gap-2">
                {event.attendedStudents.map((id, index) => (
                  <span key={index} className="bg-green-100 text-green-800 px-2 py-1 rounded text-sm">
                    {id}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {event.status === 'rejected' && event.adminFeedback && (
        <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-lg">
          <p className="text-sm text-red-800">
            <strong>Rejection Reason:</strong> {event.adminFeedback}
          </p>
        </div>
      )}

      <div className="mt-4 flex space-x-2">
        <button 
          onClick={() => handleMediaUpload('photos')}
          className="flex items-center space-x-2 bg-gray-600 text-white px-4 py-2 rounded-lg hover:bg-gray-700 transition-colors"
        >
          <Camera size={16} />
          <span>Upload Photos</span>
        </button>
        <button 
          onClick={() => handleMediaUpload('certificates')}
          className="flex items-center space-x-2 bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700 transition-colors"
        >
          <Award size={16} />
          <span>Upload Certificates</span>
        </button>
      </div>

      {(event.photos.length > 0 || event.certificates.length > 0) && (
        <div className="mt-4 p-4 bg-blue-50 rounded-lg">
          <div className="grid md:grid-cols-2 gap-4">
            {event.photos.length > 0 && (
              <div>
                <p className="text-sm font-medium text-blue-800 mb-2">Photos ({event.photos.length})</p>
                <div className="flex space-x-2">
                  {event.photos.slice(0, 3).map((photo, index) => (
                    <img key={index} src={photo} alt="Event" className="w-12 h-12 object-cover rounded" />
                  ))}
                </div>
              </div>
            )}
            {event.certificates.length > 0 && (
              <div>
                <p className="text-sm font-medium text-purple-800 mb-2">Certificates ({event.certificates.length})</p>
                <div className="text-sm text-purple-600">
                  {event.certificates.length} certificate(s) uploaded
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

function StudentDashboard({ 
  user, events, onLogout, onRegister, onAddFeedback, currentPage, setCurrentPage, sidebarOpen, setSidebarOpen 
}: {
  user: User;
  events: Event[];
  onLogout: () => void;
  onRegister: (eventId: string, studentId: string) => void;
  onAddFeedback: (eventId: string, feedback: EventFeedback) => void;
  currentPage: string;
  setCurrentPage: (page: string) => void;
  sidebarOpen: boolean;
  setSidebarOpen: (open: boolean) => void;
}) {
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [searchTerm, setSearchTerm] = useState('');

  const filteredEvents = events.filter(event => {
    const matchesCategory = selectedCategory === 'All' || event.category === selectedCategory;
    const matchesSearch = event.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         event.description.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const registeredEvents = events.filter(e => e.registeredStudents.includes(user.studentId!));
  const attendedEvents = events.filter(e => e.attendedStudents.includes(user.studentId!));

  const renderContent = () => {
    switch (currentPage) {
      case 'analytics':
        return <StudentAnalytics events={events} studentId={user.studentId!} />;
      case 'registered':
        return <StudentRegisteredEvents events={registeredEvents} studentId={user.studentId!} onAddFeedback={onAddFeedback} />;
      case 'events':
        return (
          <div className="space-y-6">
            <div className="bg-white rounded-xl p-6 shadow-lg">
              <div className="flex flex-col md:flex-row gap-4 mb-6">
                <input
                  type="text"
                  placeholder="Search events..."
                  className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
                <select
                  className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500"
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                >
                  <option value="All">All Categories</option>
                  {categories.map(cat => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="bg-white rounded-xl p-6 shadow-lg">
              <h3 className="text-xl font-semibold mb-6 text-gray-800">Available Events</h3>
              {filteredEvents.length === 0 ? (
                <div className="text-center py-12">
                  <Calendar size={64} className="mx-auto text-gray-400 mb-4" />
                  <p className="text-gray-500 text-lg">No events available</p>
                </div>
              ) : (
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {filteredEvents.map(event => (
                    <StudentEventCard 
                      key={event.id} 
                      event={event} 
                      onRegister={() => onRegister(event.id, user.studentId!)}
                      isRegistered={event.registeredStudents.includes(user.studentId!)}
                      hasAttended={event.attendedStudents.includes(user.studentId!)}
                    />
                  ))}
                </div>
              )}
            </div>
          </div>
        );
      default:
        return (
          <div className="space-y-6">
            <div className="grid md:grid-cols-3 gap-6">
              <StatCard 
                title="Registered Events" 
                value={registeredEvents.length} 
                icon={<Calendar />} 
                color="green" 
              />
              <StatCard 
                title="Attended Events" 
                value={attendedEvents.length} 
                icon={<CheckCircle />} 
                color="green" 
              />
              <StatCard 
                title="Available Events" 
                value={events.length} 
                icon={<Eye />} 
                color="yellow" 
              />
            </div>
            <StudentOverview events={events} studentId={user.studentId!} />
          </div>
        );
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex">
      <Sidebar 
        user={user}
        currentPage={currentPage}
        setCurrentPage={setCurrentPage}
        sidebarOpen={sidebarOpen}
        setSidebarOpen={setSidebarOpen}
        onLogout={onLogout}
      />

      <div className="flex-1 lg:ml-0">
        <header className="bg-white shadow-sm border-b p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <button
                onClick={() => setSidebarOpen(true)}
                className="lg:hidden text-gray-600 hover:text-gray-800"
              >
                <Menu size={24} />
              </button>
              <h1 className="text-2xl font-bold text-gray-800">Student Portal</h1>
            </div>
          </div>
        </header>

        <main className="p-6">
          {renderContent()}
        </main>
      </div>
    </div>
  );
}

function StudentOverview({ events, studentId }: { events: Event[]; studentId: string }) {
  const registeredEvents = events.filter(e => e.registeredStudents.includes(studentId));
  const attendedEvents = events.filter(e => e.attendedStudents.includes(studentId));
  const upcomingEvents = events.filter(e => new Date(e.date) > new Date() && e.registeredStudents.includes(studentId));

  return (
    <div className="bg-white rounded-xl p-6 shadow-lg">
      <h3 className="text-xl font-semibold mb-6 text-gray-800">My Activity</h3>
      <div className="grid md:grid-cols-2 gap-6">
        <div>
          <h4 className="font-medium mb-4">Recent Registrations</h4>
          <div className="space-y-2">
            {registeredEvents.slice(0, 3).map(event => (
              <div key={event.id} className="p-3 bg-blue-50 rounded-lg">
                <div className="font-medium text-sm">{event.title}</div>
                <div className="text-xs text-gray-600">{event.date} • {event.clubName}</div>
              </div>
            ))}
          </div>
        </div>
        <div>
          <h4 className="font-medium mb-4">Upcoming Events</h4>
          <div className="space-y-2">
            {upcomingEvents.slice(0, 3).map(event => (
              <div key={event.id} className="p-3 bg-green-50 rounded-lg">
                <div className="font-medium text-sm">{event.title}</div>
                <div className="text-xs text-gray-600">{event.date} • {event.venue}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function StudentAnalytics({ events, studentId }: { events: Event[]; studentId: string }) {
  const registeredEvents = events.filter(e => e.registeredStudents.includes(studentId));
  const attendedEvents = events.filter(e => e.attendedStudents.includes(studentId));
  
  const categoryStats = categories.map(cat => ({
    category: cat,
    registered: registeredEvents.filter(e => e.category === cat).length,
    attended: attendedEvents.filter(e => e.category === cat).length
  }));

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-xl p-6 shadow-lg">
        <h3 className="text-xl font-semibold mb-6 text-gray-800">My Event Analytics</h3>
        <div className="grid md:grid-cols-2 gap-6">
          <div>
            <h4 className="font-medium mb-4">Participation by Category</h4>
            <div className="space-y-3">
              {categoryStats.map(item => (
                <div key={item.category} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <span className="font-medium">{item.category}</span>
                  <div className="flex space-x-4">
                    <span className="text-blue-600">{item.registered} registered</span>
                    <span className="text-green-600">{item.attended} attended</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div>
            <h4 className="font-medium mb-4">Monthly Activity</h4>
            <div className="space-y-3">
              <div className="p-4 bg-blue-50 rounded-lg">
                <div className="text-2xl font-bold text-blue-600">
                  {registeredEvents.filter(e => e.date.includes('2024-02')).length}
                </div>
                <div className="text-sm text-blue-800">February Registrations</div>
              </div>
              <div className="p-4 bg-green-50 rounded-lg">
                <div className="text-2xl font-bold text-green-600">
                  {attendedEvents.filter(e => e.date.includes('2024-02')).length}
                </div>
                <div className="text-sm text-green-800">February Attendance</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function StudentRegisteredEvents({ events, studentId, onAddFeedback }: { 
  events: Event[]; 
  studentId: string; 
  onAddFeedback: (eventId: string, feedback: EventFeedback) => void; 
}) {
  const [feedbackForm, setFeedbackForm] = useState<{eventId: string; rating: number; comment: string} | null>(null);

  const handleSubmitFeedback = () => {
    if (feedbackForm && feedbackForm.rating > 0) {
      const feedback: EventFeedback = {
        studentId,
        studentName: 'Student Name', // In real app, get from user data
        rating: feedbackForm.rating,
        comment: feedbackForm.comment,
        date: new Date().toISOString().split('T')[0]
      };
      onAddFeedback(feedbackForm.eventId, feedback);
      setFeedbackForm(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-xl p-6 shadow-lg">
        <h3 className="text-xl font-semibold mb-6 text-gray-800">My Registered Events</h3>
        {events.length === 0 ? (
          <p className="text-gray-500 text-center py-8">No registered events</p>
        ) : (
          <div className="space-y-4">
            {events.map(event => (
              <div key={event.id} className="border border-gray-200 rounded-lg p-4">
                <div className="flex justify-between items-start mb-2">
                  <h4 className="font-semibold text-lg">{event.title}</h4>
                  <div className="flex space-x-2">
                    {event.attendedStudents.includes(studentId) && (
                      <>
                        {event.photos.length > 0 && (
                          <button className="flex items-center space-x-1 bg-blue-600 text-white px-3 py-1 rounded text-sm hover:bg-blue-700 transition-colors">
                            <Image size={14} />
                            <span>Photos</span>
                          </button>
                        )}
                        {event.certificates.length > 0 && (
                          <button className="flex items-center space-x-1 bg-purple-600 text-white px-3 py-1 rounded text-sm hover:bg-purple-700 transition-colors">
                            <FileText size={14} />
                            <span>Certificate</span>
                          </button>
                        )}
                        {!event.feedback.some(f => f.studentId === studentId) && (
                          <button 
                            onClick={() => setFeedbackForm({eventId: event.id, rating: 0, comment: ''})}
                            className="flex items-center space-x-1 bg-green-600 text-white px-3 py-1 rounded text-sm hover:bg-green-700 transition-colors"
                          >
                            <Star size={14} />
                            <span>Feedback</span>
                          </button>
                        )}
                      </>
                    )}
                  </div>
                </div>
                
                <p className="text-gray-600 mb-3">{event.description}</p>
                
                <div className="flex flex-wrap gap-4 text-sm text-gray-500 mb-3">
                  <span>{event.category}</span>
                  <span>{event.date}</span>
                  <span>{event.venue}</span>
                  <span>{event.clubName}</span>
                </div>

                <div className="flex items-center space-x-4 text-sm">
                  <span className={`px-2 py-1 rounded ${
                    event.attendedStudents.includes(studentId) 
                      ? 'bg-green-100 text-green-800' 
                      : 'bg-blue-100 text-blue-800'
                  }`}>
                    {event.attendedStudents.includes(studentId) ? 'Attended' : 'Registered'}
                  </span>
                  {event.averageRating > 0 && (
                    <div className="flex items-center space-x-1">
                      <Star size={14} className="text-yellow-500" />
                      <span>{event.averageRating.toFixed(1)}</span>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {feedbackForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl p-6 w-full max-w-md">
            <h3 className="text-xl font-semibold mb-4">Event Feedback</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2">Rating</label>
                <div className="flex space-x-2">
                  {[1, 2, 3, 4, 5].map(rating => (
                    <button
                      key={rating}
                      onClick={() => setFeedbackForm({...feedbackForm, rating})}
                      className={`p-2 ${feedbackForm.rating >= rating ? 'text-yellow-500' : 'text-gray-300'}`}
                    >
                      <Star size={24} className={feedbackForm.rating >= rating ? 'fill-current' : ''} />
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Comment</label>
                <textarea
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg resize-none"
                  rows={3}
                  value={feedbackForm.comment}
                  onChange={(e) => setFeedbackForm({...feedbackForm, comment: e.target.value})}
                  placeholder="Share your experience..."
                />
              </div>
              <div className="flex space-x-3">
                <button
                  onClick={handleSubmitFeedback}
                  className="flex-1 bg-red-600 text-white py-2 rounded-lg hover:bg-red-700 transition-colors"
                  disabled={feedbackForm.rating === 0}
                >
                  Submit Feedback
                </button>
                <button
                  onClick={() => setFeedbackForm(null)}
                  className="flex-1 bg-gray-500 text-white py-2 rounded-lg hover:bg-gray-600 transition-colors"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function StudentEventCard({ event, onRegister, isRegistered, hasAttended }: {
  event: Event;
  onRegister: () => void;
  isRegistered: boolean;
  hasAttended: boolean;
}) {
  return (
    <div className="border border-gray-200 rounded-xl p-6 hover:shadow-lg transition-all duration-300 transform hover:scale-[1.02]">
      <div className="mb-4">
        <h4 className="font-semibold text-lg text-gray-800 mb-2">{event.title}</h4>
        <p className="text-gray-600 text-sm line-clamp-3">{event.description}</p>
      </div>

      <div className="space-y-2 text-sm text-gray-500 mb-4">
        <div className="flex items-center space-x-2">
          <Tag size={14} />
          <span>{event.category}</span>
        </div>
        <div className="flex items-center space-x-2">
          <Calendar size={14} />
          <span>{event.date}</span>
        </div>
        <div className="flex items-center space-x-2">
          <Clock size={14} />
          <span>{event.startTime} - {event.endTime}</span>
        </div>
        <div className="flex items-center space-x-2">
          <MapPin size={14} />
          <span>{event.venue}</span>
        </div>
        <div className="flex items-center space-x-2">
          <Users size={14} />
          <span>{event.clubName}</span>
        </div>
      </div>

      {event.averageRating > 0 && (
        <div className="flex items-center space-x-2 mb-4">
          <Star size={16} className="text-yellow-500 fill-current" />
          <span className="text-sm font-medium">{event.averageRating.toFixed(1)}</span>
          <span className="text-xs text-gray-500">({event.feedback.length} reviews)</span>
        </div>
      )}

      <div className="space-y-2">
        {!isRegistered ? (
          <button
            onClick={onRegister}
            className="w-full bg-red-600 text-white py-2 rounded-lg hover:bg-red-700 transition-colors font-medium transform hover:scale-[1.02]"
          >
            Register Now
          </button>
        ) : (
          <div className="space-y-2">
            <div className="w-full bg-green-100 text-green-800 py-2 rounded-lg text-center font-medium">
              {hasAttended ? '✓ Attended' : '✓ Registered'}
            </div>
            {hasAttended && (
              <div className="flex space-x-2">
                {event.photos.length > 0 && (
                  <button className="flex-1 bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 transition-colors flex items-center justify-center space-x-1">
                    <Download size={16} />
                    <span>Photos</span>
                  </button>
                )}
                {event.certificates.length > 0 && (
                  <button className="flex-1 bg-purple-600 text-white py-2 rounded-lg hover:bg-purple-700 transition-colors flex items-center justify-center space-x-1">
                    <Award size={16} />
                    <span>Certificate</span>
                  </button>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

function EventFormModal({ onSubmit, onClose, clubName, clubEmail }: {
  onSubmit: (event: Event) => void;
  onClose: () => void;
  clubName: string;
  clubEmail: string;
}) {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: categories[0],
    date: '',
    startTime: '',
    endTime: '',
    venue: ''
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const newEvent: Event = {
      id: Math.random().toString(),
      ...formData,
      clubName,
      clubEmail,
      status: 'pending',
      registeredStudents: [],
      attendedStudents: [],
      photos: [],
      certificates: [],
      feedback: [],
      averageRating: 0
    };

    onSubmit(newEvent);
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-2xl p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-gray-800">Create New Event</h2>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700 text-xl"
          >
            ×
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Event Title</label>
            <input
              type="text"
              required
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Description</label>
            <textarea
              required
              rows={4}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500 resize-none"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            />
          </div>

          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Category</label>
              <select
                required
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500"
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
              >
                {categories.map(cat => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Date</label>
              <input
                type="date"
                required
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500"
                value={formData.date}
                onChange={(e) => setFormData({ ...formData, date: e.target.value })}
              />
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Start Time</label>
              <input
                type="time"
                required
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500"
                value={formData.startTime}
                onChange={(e) => setFormData({ ...formData, startTime: e.target.value })}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">End Time</label>
              <input
                type="time"
                required
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500"
                value={formData.endTime}
                onChange={(e) => setFormData({ ...formData, endTime: e.target.value })}
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Venue</label>
            <input
              type="text"
              required
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500"
              value={formData.venue}
              onChange={(e) => setFormData({ ...formData, venue: e.target.value })}
            />
          </div>

          <div className="flex space-x-4 pt-4">
            <button
              type="submit"
              className="flex-1 bg-red-600 text-white py-3 rounded-lg font-semibold hover:bg-red-700 transition-colors"
            >
              Submit for Approval
            </button>
            <button
              type="button"
              onClick={onClose}
              className="flex-1 bg-gray-500 text-white py-3 rounded-lg font-semibold hover:bg-gray-600 transition-colors"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function EventEditModal({ event, onUpdate, onClose }: {
  event: Event;
  onUpdate: (event: Event) => void;
  onClose: () => void;
}) {
  const [formData, setFormData] = useState({
    title: event.title,
    description: event.description,
    category: event.category,
    date: event.date,
    startTime: event.startTime,
    endTime: event.endTime,
    venue: event.venue
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdate({ ...event, ...formData });
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-2xl p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-gray-800">Edit Event</h2>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700 text-xl"
          >
            ×
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Event Title</label>
            <input
              type="text"
              required
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Description</label>
            <textarea
              required
              rows={4}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500 resize-none"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            />
          </div>

          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Category</label>
              <select
                required
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500"
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
              >
                {categories.map(cat => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Date</label>
              <input
                type="date"
                required
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500"
                value={formData.date}
                onChange={(e) => setFormData({ ...formData, date: e.target.value })}
              />
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Start Time</label>
              <input
                type="time"
                required
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500"
                value={formData.startTime}
                onChange={(e) => setFormData({ ...formData, startTime: e.target.value })}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">End Time</label>
              <input
                type="time"
                required
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500"
                value={formData.endTime}
                onChange={(e) => setFormData({ ...formData, endTime: e.target.value })}
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Venue</label>
            <input
              type="text"
              required
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500"
              value={formData.venue}
              onChange={(e) => setFormData({ ...formData, venue: e.target.value })}
            />
          </div>

          <div className="flex space-x-4 pt-4">
            <button
              type="submit"
              className="flex-1 bg-red-600 text-white py-3 rounded-lg font-semibold hover:bg-red-700 transition-colors"
            >
              Update Event
            </button>
            <button
              type="button"
              onClick={onClose}
              className="flex-1 bg-gray-500 text-white py-3 rounded-lg font-semibold hover:bg-gray-600 transition-colors"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default App;