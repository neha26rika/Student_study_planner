import React from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, Calendar, HelpCircle, MessageCircle, Upload, TrendingUp, Clock, Target } from 'lucide-react';

const Dashboard = ({ currentSyllabus, user }) => {
  const features = [
    {
      title: 'Upload Syllabus',
      description: 'Upload your course syllabus PDF and let AI analyze it',
      icon: Upload,
      link: '/upload',
      color: 'text-blue-600',
      bgColor: 'bg-blue-100'
    },
    {
      title: 'Study Schedule',
      description: 'Generate personalized study schedules based on your syllabus',
      icon: Calendar,
      link: '/schedule',
      color: 'text-green-600',
      bgColor: 'bg-green-100'
    },
    {
      title: 'Practice Questions',
      description: 'Get AI-generated questions to test your knowledge',
      icon: HelpCircle,
      link: '/questions',
      color: 'text-purple-600',
      bgColor: 'bg-purple-100'
    },
    {
      title: 'Study Assistant',
      description: 'Chat with AI to clarify doubts and get explanations',
      icon: MessageCircle,
      link: '/chat',
      color: 'text-orange-600',
      bgColor: 'bg-orange-100'
    }
  ];

  const stats = [
    { label: 'Study Hours', value: '24', icon: Clock, color: 'text-blue-600' },
    { label: 'Questions Solved', value: '156', icon: Target, color: 'text-green-600' },
    { label: 'Progress', value: '67%', icon: TrendingUp, color: 'text-purple-600' },
  ];

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="text-center">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">
          Welcome back, {user.name}! 👋
        </h1>
        <p className="text-gray-600">
          Your AI-powered study companion is ready to help you succeed
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {stats.map((stat, index) => (
          <div key={index} className="card">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">{stat.label}</p>
                <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
              </div>
              <div className={`p-3 rounded-full bg-gray-100`}>
                <stat.icon className={`h-6 w-6 ${stat.color}`} />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Current Syllabus Status */}
      {currentSyllabus ? (
        <div className="card bg-gradient-to-r from-blue-50 to-purple-50 border-blue-200">
          <div className="flex items-start justify-between">
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                Current Syllabus
              </h3>
              <p className="text-gray-600 mb-1">
                📄 {currentSyllabus.fileName}
              </p>
              <p className="text-sm text-gray-500">
                Uploaded: {new Date(currentSyllabus.uploadedAt || Date.now()).toLocaleDateString()}
              </p>
            </div>
            <div className="flex space-x-2">
              <Link to="/schedule" className="btn-primary text-sm">
                View Schedule
              </Link>
              <Link to="/questions" className="btn-secondary text-sm">
                Practice
              </Link>
            </div>
          </div>
        </div>
      ) : (
        <div className="card text-center py-8">
          <BookOpen className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-gray-900 mb-2">
            No Syllabus Uploaded Yet
          </h3>
          <p className="text-gray-600 mb-4">
            Upload your course syllabus to get started with AI-powered study planning
          </p>
          <Link to="/upload" className="btn-primary">
            Upload Syllabus
          </Link>
        </div>
      )}

      {/* Feature Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {features.map((feature, index) => (
          <Link
            key={index}
            to={feature.link}
            className="card hover:shadow-lg transition-shadow cursor-pointer group"
          >
            <div className="flex items-start space-x-4">
              <div className={`p-3 rounded-lg ${feature.bgColor} group-hover:scale-110 transition-transform`}>
                <feature.icon className={`h-6 w-6 ${feature.color}`} />
              </div>
              <div className="flex-1">
                <h3 className="text-lg font-semibold text-gray-900 mb-2 group-hover:text-blue-600 transition-colors">
                  {feature.title}
                </h3>
                <p className="text-gray-600 text-sm">
                  {feature.description}
                </p>
              </div>
            </div>
          </Link>
        ))}
      </div>

      {/* Quick Actions */}
      <div className="card">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <button className="p-4 text-center rounded-lg border border-gray-200 hover:bg-gray-50 transition-colors">
            <Calendar className="h-6 w-6 text-blue-600 mx-auto mb-2" />
            <span className="text-sm font-medium">Today's Plan</span>
          </button>
          <button className="p-4 text-center rounded-lg border border-gray-200 hover:bg-gray-50 transition-colors">
            <HelpCircle className="h-6 w-6 text-green-600 mx-auto mb-2" />
            <span className="text-sm font-medium">Quick Quiz</span>
          </button>
          <button className="p-4 text-center rounded-lg border border-gray-200 hover:bg-gray-50 transition-colors">
            <MessageCircle className="h-6 w-6 text-purple-600 mx-auto mb-2" />
            <span className="text-sm font-medium">Ask AI</span>
          </button>
          <button className="p-4 text-center rounded-lg border border-gray-200 hover:bg-gray-50 transition-colors">
            <TrendingUp className="h-6 w-6 text-orange-600 mx-auto mb-2" />
            <span className="text-sm font-medium">Progress</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;