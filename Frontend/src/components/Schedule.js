import React, { useState, useEffect } from 'react';
import { Calendar, Clock, Target, BookOpen, Settings, Loader } from 'lucide-react';
import axios from 'axios';

const Schedule = ({ currentSyllabus }) => {
  const [schedule, setSchedule] = useState(null);
  const [loading, setLoading] = useState(false);
  const [preferences, setPreferences] = useState({
    dailyHours: 2,
    daysPerWeek: 5,
    difficulty: 'medium',
    examDate: ''
  });
  const [showPreferences, setShowPreferences] = useState(false);

  const generateSchedule = async () => {
    if (!currentSyllabus) {
      alert('Please upload a syllabus first');
      return;
    }

    setLoading(true);
    try {
      const response = await axios.post(
        `/api/schedule/generate/${currentSyllabus.syllabusId}`,
        preferences
      );
      setSchedule(response.data.schedule);
    } catch (error) {
      console.error('Schedule generation failed:', error);
      alert('Failed to generate schedule. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // Load existing schedule if available
    if (currentSyllabus) {
      const fetchExistingSchedule = async () => {
        try {
          const response = await axios.get(`/api/schedule/schedules/${currentSyllabus.syllabusId}`);
          if (response.data.length > 0) {
            setSchedule(response.data[0].schedule_data);
          }
        } catch (error) {
          console.error('Failed to load existing schedule:', error);
        }
      };
      fetchExistingSchedule();
    }
  }, [currentSyllabus]);

  if (!currentSyllabus) {
    return (
      <div className="max-w-4xl mx-auto text-center py-12">
        <BookOpen className="h-16 w-16 text-gray-400 mx-auto mb-4" />
        <h2 className="text-2xl font-bold text-gray-900 mb-2">No Syllabus Found</h2>
        <p className="text-gray-600 mb-6">Please upload a syllabus first to generate a study schedule</p>
        <button 
          onClick={() => window.location.href = '/upload'}
          className="btn-primary"
        >
          Upload Syllabus
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Study Schedule</h1>
          <p className="text-gray-600">AI-generated personalized study plan</p>
        </div>
        <div className="flex space-x-3">
          <button
            onClick={() => setShowPreferences(!showPreferences)}
            className="btn-secondary flex items-center space-x-2"
          >
            <Settings className="h-4 w-4" />
            <span>Preferences</span>
          </button>
          <button
            onClick={generateSchedule}
            disabled={loading}
            className="btn-primary flex items-center space-x-2"
          >
            {loading ? (
              <Loader className="h-4 w-4 animate-spin" />
            ) : (
              <Calendar className="h-4 w-4" />
            )}
            <span>{schedule ? 'Regenerate' : 'Generate'} Schedule</span>
          </button>
        </div>
      </div>

      {/* Current Syllabus Info */}
      <div className="card bg-blue-50 border-blue-200">
        <div className="flex items-center space-x-3">
          <BookOpen className="h-5 w-5 text-blue-600" />
          <div>
            <p className="font-medium text-blue-900">Current Syllabus:</p>
            <p className="text-blue-700 text-sm">{currentSyllabus.fileName}</p>
          </div>
        </div>
      </div>

      {/* Preferences Panel */}
      {showPreferences && (
        <div className="card">
          <h3 className="text-lg font-semibold mb-4">Study Preferences</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Daily Study Hours
              </label>
              <select
                value={preferences.dailyHours}
                onChange={(e) => setPreferences({...preferences, dailyHours: parseInt(e.target.value)})}
                className="input-field"
              >
                <option value={1}>1 hour</option>
                <option value={2}>2 hours</option>
                <option value={3}>3 hours</option>
                <option value={4}>4 hours</option>
                <option value={5}>5+ hours</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Study Days Per Week
              </label>
              <select
                value={preferences.daysPerWeek}
                onChange={(e) => setPreferences({...preferences, daysPerWeek: parseInt(e.target.value)})}
                className="input-field"
              >
                <option value={3}>3 days</option>
                <option value={4}>4 days</option>
                <option value={5}>5 days</option>
                <option value={6}>6 days</option>
                <option value={7}>7 days</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Difficulty Level
              </label>
              <select
                value={preferences.difficulty}
                onChange={(e) => setPreferences({...preferences, difficulty: e.target.value})}
                className="input-field"
              >
                <option value="easy">Easy</option>
                <option value="medium">Medium</option>
                <option value="hard">Hard</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Exam Date (Optional)
              </label>
              <input
                type="date"
                value={preferences.examDate}
                onChange={(e) => setPreferences({...preferences, examDate: e.target.value})}
                className="input-field"
              />
            </div>
          </div>
        </div>
      )}

      {/* Loading State */}
      {loading && (
        <div className="card text-center py-12">
          <Loader className="h-12 w-12 text-blue-600 mx-auto mb-4 animate-spin" />
          <h3 className="text-lg font-semibold text-gray-900 mb-2">
            Generating Your Study Schedule...
          </h3>
          <p className="text-gray-600">
            Our AI is analyzing your syllabus and creating a personalized plan
          </p>
        </div>
      )}

      {/* Schedule Display */}
      {schedule && !loading && (
        <div className="space-y-6">
          {/* Schedule Overview */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="card text-center">
              <Clock className="h-8 w-8 text-blue-600 mx-auto mb-2" />
              <p className="text-2xl font-bold text-gray-900">
                {schedule.totalWeeks || 'N/A'}
              </p>
              <p className="text-gray-600 text-sm">Total Weeks</p>
            </div>
            <div className="card text-center">
              <Target className="h-8 w-8 text-green-600 mx-auto mb-2" />
              <p className="text-2xl font-bold text-gray-900">
                {preferences.dailyHours}h
              </p>
              <p className="text-gray-600 text-sm">Daily Study Time</p>
            </div>
            <div className="card text-center">
              <Calendar className="h-8 w-8 text-purple-600 mx-auto mb-2" />
              <p className="text-2xl font-bold text-gray-900">
                {preferences.daysPerWeek}
              </p>
              <p className="text-gray-600 text-sm">Days Per Week</p>
            </div>
          </div>

          {/* Weekly Schedule */}
          {schedule.weeklySchedule && schedule.weeklySchedule.length > 0 ? (
            <div className="space-y-4">
              <h2 className="text-xl font-bold text-gray-900">Weekly Breakdown</h2>
              {schedule.weeklySchedule.map((week, index) => (
                <WeekCard key={index} week={week} />
              ))}
            </div>
          ) : (
            <div className="card">
              <h3 className="font-semibold mb-2">Generated Schedule</h3>
              <div className="prose text-gray-700">
                {schedule.rawSchedule ? (
                  <pre className="whitespace-pre-wrap text-sm">{schedule.rawSchedule}</pre>
                ) : (
                  <p>Schedule generated successfully! Please regenerate for detailed breakdown.</p>
                )}
              </div>
            </div>
          )}

          {/* Milestones */}
          {schedule.milestones && schedule.milestones.length > 0 && (
            <div className="card">
              <h3 className="text-lg font-semibold mb-4">Study Milestones</h3>
              <div className="space-y-3">
                {schedule.milestones.map((milestone, index) => (
                  <div key={index} className="flex items-center space-x-3 p-3 bg-yellow-50 rounded-lg">
                    <Target className="h-5 w-5 text-yellow-600" />
                    <div>
                      <p className="font-medium text-yellow-900">
                        Week {milestone.week}: {milestone.milestone}
                      </p>
                      <p className="text-yellow-700 text-sm">{milestone.assessment}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

// Week Card Component
const WeekCard = ({ week }) => (
  <div className="card">
    <div className="flex items-center justify-between mb-4">
      <h3 className="text-lg font-semibold text-gray-900">
        Week {week.week}
      </h3>
      <div className="text-sm text-gray-600">
        {week.topics?.length || 0} topics
      </div>
    </div>
    
    {week.topics && week.topics.length > 0 && (
      <div className="mb-4">
        <p className="text-sm font-medium text-gray-700 mb-2">Topics to Cover:</p>
        <div className="flex flex-wrap gap-2">
          {week.topics.map((topic, index) => (
            <span
              key={index}
              className="px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded-full"
            >
              {topic}
            </span>
          ))}
        </div>
      </div>
    )}

    {week.dailyTasks && week.dailyTasks.length > 0 && (
      <div className="mb-4">
        <p className="text-sm font-medium text-gray-700 mb-2">Daily Schedule:</p>
        <div className="space-y-2">
          {week.dailyTasks.map((day, index) => (
            <div key={index} className="flex items-center justify-between p-2 bg-gray-50 rounded">
              <div>
                <p className="font-medium text-sm">{day.day}</p>
                <p className="text-xs text-gray-600">
                  {day.tasks?.join(', ') || 'No specific tasks'}
                </p>
              </div>
              <span className="text-xs text-gray-500">{day.duration}</span>
            </div>
          ))}
        </div>
      </div>
    )}

    {week.goals && week.goals.length > 0 && (
      <div>
        <p className="text-sm font-medium text-gray-700 mb-2">Weekly Goals:</p>
        <ul className="text-sm text-gray-600 space-y-1">
          {week.goals.map((goal, index) => (
            <li key={index} className="flex items-start">
              <span className="text-green-600 mr-2">•</span>
              {goal}
            </li>
          ))}
        </ul>
      </div>
    )}
  </div>
);

export default Schedule;