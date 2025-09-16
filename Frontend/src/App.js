import React from 'react';

const { createElement: e, useState, useEffect } = React;

// Upload Component
function UploadPage() {
  const [isDragging, setIsDragging] = useState(false);
  const [uploadStatus, setUploadStatus] = useState('');
  const [isUploading, setIsUploading] = useState(false);

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = async (e) => {
    e.preventDefault();
    setIsDragging(false);
    
    const files = Array.from(e.dataTransfer.files);
    const pdfFile = files.find(file => file.type === 'application/pdf');
    
    if (pdfFile) {
      await uploadFile(pdfFile);
    } else {
      setUploadStatus('❌ Please upload a PDF file only');
    }
  };

  const handleFileSelect = async (e) => {
    const file = e.target.files[0];
    if (file && file.type === 'application/pdf') {
      await uploadFile(file);
    } else {
      setUploadStatus('❌ Please select a PDF file');
    }
  };

  const uploadFile = async (file) => {
    setIsUploading(true);
    setUploadStatus('📤 Uploading your syllabus...');

    const formData = new FormData();
    formData.append('syllabus', file);
    formData.append('studentName', 'Student');

    try {
      const response = await fetch('/api/upload/syllabus', {
        method: 'POST',
        body: formData
      });

      if (response.ok) {
        const result = await response.json();
        setUploadStatus(`✅ Success! Uploaded "${result.fileName}" - Found ${result.analysis?.topics?.length || 0} topics`);
        
        // Save to localStorage
        localStorage.setItem('currentSyllabus', JSON.stringify({
          syllabusId: result.syllabusId,
          fileName: result.fileName,
          analysis: result.analysis,
          uploadedAt: new Date().toISOString()
        }));
      } else {
        const error = await response.json();
        setUploadStatus(`❌ Upload failed: ${error.error}`);
      }
    } catch (error) {
      setUploadStatus(`❌ Network error: ${error.message}`);
    }

    setIsUploading(false);
  };

  return e('div', {
    style: {
      backgroundColor: 'white',
      borderRadius: '1rem',
      padding: '2rem',
      boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)',
      maxWidth: '800px',
      margin: '0 auto'
    }
  }, [
    // Header
    e('div', {
      key: 'header',
      style: { textAlign: 'center', marginBottom: '2rem' }
    }, [
      e('div', {
        key: 'icon',
        style: { fontSize: '4rem', marginBottom: '1rem' }
      }, '📄'),
      e('h2', {
        key: 'title',
        style: { fontSize: '2rem', marginBottom: '0.5rem', color: '#1f2937' }
      }, 'Upload Your Syllabus'),
      e('p', {
        key: 'subtitle',
        style: { color: '#6b7280', fontSize: '1rem' }
      }, 'Upload your course syllabus PDF and let our AI analyze it')
    ]),

    // Upload Area
    e('div', {
      key: 'upload-area',
      style: {
        border: isDragging ? '3px dashed #3b82f6' : '2px dashed #d1d5db',
        borderRadius: '1rem',
        padding: '3rem',
        textAlign: 'center',
        backgroundColor: isDragging ? '#eff6ff' : '#f9fafb',
        cursor: 'pointer',
        transition: 'all 0.3s ease',
        marginBottom: '2rem'
      },
      onDragOver: handleDragOver,
      onDragLeave: handleDragLeave,
      onDrop: handleDrop,
      onClick: () => document.getElementById('file-input').click()
    }, [
      e('input', {
        key: 'file-input',
        id: 'file-input',
        type: 'file',
        accept: '.pdf',
        style: { display: 'none' },
        onChange: handleFileSelect
      }),
      
      e('div', {
        key: 'upload-icon',
        style: { fontSize: '3rem', marginBottom: '1rem' }
      }, isUploading ? '⏳' : '📤'),
      
      e('p', {
        key: 'upload-text',
        style: { 
          fontSize: '1.1rem', 
          fontWeight: '500', 
          marginBottom: '0.5rem',
          color: isDragging ? '#3b82f6' : '#374151'
        }
      }, isUploading ? 'Processing...' : (isDragging ? 'Drop your PDF here!' : 'Drag & drop your syllabus PDF here')),
      
      e('p', {
        key: 'or-text',
        style: { color: '#6b7280', fontSize: '0.9rem' }
      }, 'or click to browse files')
    ]),

    // Status Message
    uploadStatus && e('div', {
      key: 'status',
      style: {
        padding: '1rem',
        borderRadius: '0.5rem',
        backgroundColor: uploadStatus.includes('✅') ? '#f0fdf4' : '#fef2f2',
        border: uploadStatus.includes('✅') ? '1px solid #bbf7d0' : '1px solid #fecaca',
        color: uploadStatus.includes('✅') ? '#166534' : '#dc2626',
        textAlign: 'center',
        marginBottom: '1rem'
      }
    }, uploadStatus)
  ]);
}

// Schedule Component
// Fixed Schedule Component
function SchedulePage() {
  const [schedule, setSchedule] = useState(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [preferences, setPreferences] = useState({
    dailyHours: 2,
    daysPerWeek: 5,
    difficulty: 'medium',
    examDate: ''
  });
  const [currentSyllabus, setCurrentSyllabus] = useState(null);

  useEffect(() => {
    const saved = localStorage.getItem('currentSyllabus');
    if (saved) {
      try {
        setCurrentSyllabus(JSON.parse(saved));
      } catch (error) {
        console.error('Error loading syllabus:', error);
      }
    }
  }, []);

  const generateSchedule = async () => {
    if (!currentSyllabus) {
      alert('Please upload a syllabus first from the Upload tab!');
      return;
    }

    setIsGenerating(true);
    
    try {
      const response = await fetch(`/api/schedule/generate/${currentSyllabus.syllabusId}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(preferences)
      });

      if (response.ok) {
        const result = await response.json();
        setSchedule(result.schedule);
      } else {
        const error = await response.json();
        alert(`Failed to generate schedule: ${error.error}`);
      }
    } catch (error) {
      alert(`Network error: ${error.message}`);
      console.error('Schedule generation error:', error);
    }

    setIsGenerating(false);
  };

  // Handle preference changes
  const handlePreferenceChange = (key, value) => {
    setPreferences(prev => ({
      ...prev,
      [key]: value
    }));
  };

  if (!currentSyllabus) {
    return e('div', {
      style: {
        backgroundColor: 'white',
        borderRadius: '1rem',
        padding: '3rem',
        textAlign: 'center',
        boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)'
      }
    }, [
      e('div', {
        key: 'icon',
        style: { fontSize: '4rem', marginBottom: '1rem' }
      }, '📄'),
      e('h2', {
        key: 'title',
        style: { fontSize: '1.5rem', marginBottom: '1rem', color: '#1f2937' }
      }, 'No Syllabus Found'),
      e('p', {
        key: 'desc',
        style: { color: '#6b7280', marginBottom: '2rem' }
      }, 'Please upload a syllabus first to generate a study schedule'),
      e('button', {
        key: 'btn',
        onClick: () => alert('Go to Upload tab to add your syllabus!'),
        style: {
          backgroundColor: '#3b82f6',
          color: 'white',
          padding: '0.75rem 1.5rem',
          border: 'none',
          borderRadius: '0.5rem',
          cursor: 'pointer',
          fontSize: '1rem'
        }
      }, 'Upload Syllabus First')
    ]);
  }

  return e('div', {
    style: {
      backgroundColor: 'white',
      borderRadius: '1rem',
      padding: '2rem',
      boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)',
      maxWidth: '1000px',
      margin: '0 auto'
    }
  }, [
    // Header
    e('div', {
      key: 'header',
      style: { textAlign: 'center', marginBottom: '2rem' }
    }, [
      e('div', {
        key: 'icon',
        style: { fontSize: '3rem', marginBottom: '0.5rem' }
      }, '📅'),
      e('h2', {
        key: 'title',
        style: { fontSize: '2rem', marginBottom: '0.5rem', color: '#1f2937' }
      }, 'AI Study Schedule'),
      e('p', {
        key: 'subtitle',
        style: { color: '#6b7280', fontSize: '1rem' }
      }, `Schedule for: ${currentSyllabus.fileName}`)
    ]),

    // Preferences
    e('div', {
      key: 'preferences',
      style: {
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
        gap: '1rem',
        backgroundColor: '#f8fafc',
        padding: '1.5rem',
        borderRadius: '0.5rem',
        marginBottom: '1.5rem'
      }
    }, [
      // Daily Hours
      e('div', { key: 'hours' }, [
        e('label', {
          key: 'hours-label',
          style: { display: 'block', fontSize: '0.9rem', fontWeight: '500', marginBottom: '0.5rem', color: '#374151' }
        }, 'Daily Study Hours'),
        e('select', {
          key: 'hours-select',
          value: preferences.dailyHours,
          onChange: (e) => handlePreferenceChange('dailyHours', parseInt(e.target.value)),
          style: {
            width: '100%',
            padding: '0.5rem',
            border: '1px solid #d1d5db',
            borderRadius: '0.25rem',
            backgroundColor: 'white'
          }
        }, [
          e('option', { key: '1', value: 1 }, '1 hour'),
          e('option', { key: '2', value: 2 }, '2 hours'),
          e('option', { key: '3', value: 3 }, '3 hours'),
          e('option', { key: '4', value: 4 }, '4 hours'),
          e('option', { key: '5', value: 5 }, '5+ hours')
        ])
      ]),

      // Days per week
      e('div', { key: 'days' }, [
        e('label', {
          key: 'days-label',
          style: { display: 'block', fontSize: '0.9rem', fontWeight: '500', marginBottom: '0.5rem', color: '#374151' }
        }, 'Study Days/Week'),
        e('select', {
          key: 'days-select',
          value: preferences.daysPerWeek,
          onChange: (e) => handlePreferenceChange('daysPerWeek', parseInt(e.target.value)),
          style: {
            width: '100%',
            padding: '0.5rem',
            border: '1px solid #d1d5db',
            borderRadius: '0.25rem',
            backgroundColor: 'white'
          }
        }, [
          e('option', { key: '3', value: 3 }, '3 days'),
          e('option', { key: '4', value: 4 }, '4 days'),
          e('option', { key: '5', value: 5 }, '5 days'),
          e('option', { key: '6', value: 6 }, '6 days'),
          e('option', { key: '7', value: 7 }, '7 days')
        ])
      ]),

      // Difficulty
      e('div', { key: 'difficulty' }, [
        e('label', {
          key: 'diff-label',
          style: { display: 'block', fontSize: '0.9rem', fontWeight: '500', marginBottom: '0.5rem', color: '#374151' }
        }, 'Difficulty Level'),
        e('select', {
          key: 'diff-select',
          value: preferences.difficulty,
          onChange: (e) => handlePreferenceChange('difficulty', e.target.value),
          style: {
            width: '100%',
            padding: '0.5rem',
            border: '1px solid #d1d5db',
            borderRadius: '0.25rem',
            backgroundColor: 'white'
          }
        }, [
          e('option', { key: 'easy', value: 'easy' }, 'Easy'),
          e('option', { key: 'medium', value: 'medium' }, 'Medium'),
          e('option', { key: 'hard', value: 'hard' }, 'Hard')
        ])
      ]),

      // Exam Date
      e('div', { key: 'exam-date' }, [
        e('label', {
          key: 'exam-label',
          style: { display: 'block', fontSize: '0.9rem', fontWeight: '500', marginBottom: '0.5rem', color: '#374151' }
        }, 'Exam Date (Optional)'),
        e('input', {
          key: 'exam-input',
          type: 'date',
          value: preferences.examDate,
          onChange: (e) => handlePreferenceChange('examDate', e.target.value),
          style: {
            width: '100%',
            padding: '0.5rem',
            border: '1px solid #d1d5db',
            borderRadius: '0.25rem',
            backgroundColor: 'white'
          }
        })
      ])
    ]),

    // Generate Button
    e('div', {
      key: 'generate-section',
      style: { textAlign: 'center', marginBottom: '2rem' }
    }, 
      e('button', {
        key: 'generate-btn',
        onClick: generateSchedule,
        disabled: isGenerating,
        style: {
          backgroundColor: isGenerating ? '#9ca3af' : '#3b82f6',
          color: 'white',
          padding: '1rem 2rem',
          border: 'none',
          borderRadius: '0.5rem',
          cursor: isGenerating ? 'not-allowed' : 'pointer',
          fontSize: '1.1rem',
          fontWeight: '600',
          boxShadow: '0 2px 4px rgba(0, 0, 0, 0.1)'
        }
      }, isGenerating ? '🤖 Generating Schedule...' : '🚀 Generate Schedule')
    ),

    // Schedule Display - FORMATTED VERSION
    schedule && e('div', {
      key: 'schedule',
      style: {
        borderTop: '2px solid #e5e7eb',
        paddingTop: '2rem'
      }
    }, [
      e('h3', {
        key: 'schedule-title',
        style: { fontSize: '1.5rem', marginBottom: '1.5rem', textAlign: 'center', color: '#1f2937' }
      }, '📋 Your Study Schedule'),

      // Formatted Schedule Display
      schedule.weeklySchedule && Array.isArray(schedule.weeklySchedule) ? 
        // Display structured schedule
        e('div', {
          key: 'weekly-schedule'
        }, [
          // Schedule Overview
          e('div', {
            key: 'overview',
            style: {
              backgroundColor: '#f0f9ff',
              padding: '1rem',
              borderRadius: '0.5rem',
              marginBottom: '1.5rem',
              textAlign: 'center'
            }
          }, [
            e('p', {
              key: 'total-weeks',
              style: { fontSize: '1.1rem', color: '#1e40af', margin: '0' }
            }, `📅 Total Duration: ${schedule.totalWeeks || 4} weeks`)
          ]),

          // Weekly breakdown
          ...schedule.weeklySchedule.map((week, index) =>
            e('div', {
              key: `week-${index}`,
              style: {
                backgroundColor: '#f8fafc',
                border: '1px solid #e2e8f0',
                borderRadius: '0.5rem',
                padding: '1.5rem',
                marginBottom: '1rem'
              }
            }, [
              e('h4', {
                key: 'week-title',
                style: { fontSize: '1.2rem', marginBottom: '1rem', color: '#1e40af', fontWeight: '600' }
              }, `📅 Week ${week.week || index + 1}`),
              
              // Topics
              week.topics && week.topics.length > 0 && e('div', {
                key: 'topics',
                style: { marginBottom: '1rem' }
              }, [
                e('strong', { 
                  key: 'topics-label',
                  style: { color: '#374151' }
                }, '📚 Topics: '),
                e('span', { 
                  key: 'topics-list',
                  style: { color: '#6b7280' }
                }, week.topics.join(', '))
              ]),

              // Daily Tasks
              week.dailyTasks && week.dailyTasks.length > 0 && e('div', {
                key: 'daily-tasks',
                style: { marginBottom: '1rem' }
              }, [
                e('strong', { 
                  key: 'tasks-label',
                  style: { display: 'block', marginBottom: '0.5rem', color: '#374151' }
                }, '📋 Daily Schedule:'),
                e('div', {
                  key: 'tasks-list',
                  style: { paddingLeft: '1rem' }
                }, 
                  week.dailyTasks.map((task, taskIndex) =>
                    e('div', {
                      key: `task-${taskIndex}`,
                      style: { 
                        marginBottom: '0.5rem',
                        color: '#6b7280',
                        fontSize: '0.9rem'
                      }
                    }, [
                      e('strong', { key: 'day', style: { color: '#374151' } }, `${task.day}: `),
                      e('span', { key: 'task-desc' }, `${task.tasks?.join(', ') || 'Study session'} (${task.duration || '2 hours'})`)
                    ])
                  )
                )
              ]),

              // Goals
              week.goals && week.goals.length > 0 && e('div', {
                key: 'goals'
              }, [
                e('strong', { 
                  key: 'goals-label',
                  style: { display: 'block', marginBottom: '0.5rem', color: '#374151' }
                }, '🎯 Weekly Goals:'),
                e('ul', {
                  key: 'goals-list',
                  style: { 
                    paddingLeft: '1.5rem',
                    margin: '0',
                    color: '#6b7280',
                    fontSize: '0.9rem'
                  }
                }, 
                  week.goals.map((goal, goalIndex) =>
                    e('li', {
                      key: `goal-${goalIndex}`,
                      style: { marginBottom: '0.25rem' }
                    }, goal)
                  )
                )
              ])
            ])
          ),

          // Milestones
          schedule.milestones && schedule.milestones.length > 0 && e('div', {
            key: 'milestones',
            style: {
              backgroundColor: '#fef3c7',
              border: '1px solid #fbbf24',
              borderRadius: '0.5rem',
              padding: '1.5rem',
              marginTop: '1rem'
            }
          }, [
            e('h4', {
              key: 'milestones-title',
              style: { fontSize: '1.1rem', marginBottom: '1rem', color: '#92400e' }
            }, '🏆 Study Milestones'),
            ...schedule.milestones.map((milestone, index) =>
              e('div', {
                key: `milestone-${index}`,
                style: { marginBottom: '0.5rem', color: '#92400e', fontSize: '0.9rem' }
              }, [
                e('strong', { key: 'week' }, `Week ${milestone.week}: `),
                e('span', { key: 'desc' }, `${milestone.milestone} - ${milestone.assessment}`)
              ])
            )
          ])
        ]) : 
        
        // Display raw schedule if structured format not available
        e('div', {
          key: 'raw-schedule',
          style: {
            backgroundColor: '#f3f4f6',
            padding: '1.5rem',
            borderRadius: '0.5rem',
            fontSize: '0.9rem',
            lineHeight: '1.6'
          }
        }, [
          schedule.message && e('div', {
            key: 'message',
            style: {
              backgroundColor: '#dbeafe',
              color: '#1e40af',
              padding: '1rem',
              borderRadius: '0.5rem',
              marginBottom: '1rem',
              textAlign: 'center'
            }
          }, schedule.message),
          
          e('pre', {
            key: 'schedule-text',
            style: {
              whiteSpace: 'pre-wrap',
              fontFamily: 'inherit',
              margin: '0',
              color: '#374151'
            }
          }, schedule.rawSchedule || JSON.stringify(schedule, null, 2))
        ])
    ])
  ]);
}

// Questions Component
function QuestionsPage() {
  const [questions, setQuestions] = useState([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [currentSyllabus, setCurrentSyllabus] = useState(null);

  useEffect(() => {
    const saved = localStorage.getItem('currentSyllabus');
    if (saved) {
      try {
        setCurrentSyllabus(JSON.parse(saved));
      } catch (error) {
        console.error('Error loading syllabus:', error);
      }
    }
  }, []);

  const generateQuestions = async () => {
    if (!currentSyllabus) {
      alert('Please upload a syllabus first from the Upload tab!');
      return;
    }

    setIsGenerating(true);
    
    try {
      const response = await fetch(`/api/schedule/questions/${currentSyllabus.syllabusId}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ count: 5 })
      });

      if (response.ok) {
        const result = await response.json();
        setQuestions(result.questions);
      } else {
        const error = await response.json();
        alert(`Failed to generate questions: ${error.error}`);
      }
    } catch (error) {
      alert(`Network error: ${error.message}`);
    }

    setIsGenerating(false);
  };

  if (!currentSyllabus) {
    return e('div', {
      style: {
        backgroundColor: 'white',
        borderRadius: '1rem',
        padding: '3rem',
        textAlign: 'center',
        boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)'
      }
    }, [
      e('div', {
        key: 'icon',
        style: { fontSize: '4rem', marginBottom: '1rem' }
      }, '❓'),
      e('h2', {
        key: 'title',
        style: { fontSize: '1.5rem', marginBottom: '1rem', color: '#1f2937' }
      }, 'No Syllabus Found'),
      e('p', {
        key: 'desc',
        style: { color: '#6b7280', marginBottom: '2rem' }
      }, 'Please upload a syllabus first to generate practice questions')
    ]);
  }

  return e('div', {
    style: {
      backgroundColor: 'white',
      borderRadius: '1rem',
      padding: '2rem',
      boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)',
      maxWidth: '800px',
      margin: '0 auto'
    }
  }, [
    // Header
    e('div', {
      key: 'header',
      style: { textAlign: 'center', marginBottom: '2rem' }
    }, [
      e('div', {
        key: 'icon',
        style: { fontSize: '3rem', marginBottom: '0.5rem' }
      }, '❓'),
      e('h2', {
        key: 'title',
        style: { fontSize: '2rem', marginBottom: '0.5rem', color: '#1f2937' }
      }, 'Practice Questions'),
      e('p', {
        key: 'subtitle',
        style: { color: '#6b7280', fontSize: '1rem' }
      }, `Questions for: ${currentSyllabus.fileName}`)
    ]),

    // Generate Button
    e('div', {
      key: 'generate-section',
      style: { textAlign: 'center', marginBottom: '2rem' }
    }, 
      e('button', {
        key: 'generate-btn',
        onClick: generateQuestions,
        disabled: isGenerating,
        style: {
          backgroundColor: isGenerating ? '#9ca3af' : '#10b981',
          color: 'white',
          padding: '1rem 2rem',
          border: 'none',
          borderRadius: '0.5rem',
          cursor: isGenerating ? 'not-allowed' : 'pointer',
          fontSize: '1.1rem',
          fontWeight: '600'
        }
      }, isGenerating ? '🤖 Generating...' : '📝 Generate Questions')
    ),

    // Questions Display
    questions.length > 0 && e('div', {
      key: 'questions',
      style: {
        borderTop: '2px solid #e5e7eb',
        paddingTop: '2rem'
      }
    }, [
      e('h3', {
        key: 'questions-title',
        style: { fontSize: '1.5rem', marginBottom: '1.5rem', textAlign: 'center' }
      }, '📝 Practice Questions'),

      e('div', {
        key: 'questions-list',
        style: { space: '1rem' }
      }, 
        questions.map((question, index) =>
          e('div', {
            key: `question-${index}`,
            style: {
              backgroundColor: '#f8fafc',
              border: '1px solid #e2e8f0',
              borderRadius: '0.5rem',
              padding: '1.5rem',
              marginBottom: '1rem'
            }
          }, [
            e('div', {
              key: 'question-header',
              style: { marginBottom: '1rem' }
            }, [
              e('span', {
                key: 'q-number',
                style: { fontWeight: 'bold', color: '#1e40af' }
              }, `Q${index + 1}:`),
              e('span', {
                key: 'difficulty',
                style: { 
                  marginLeft: '1rem',
                  padding: '0.25rem 0.5rem',
                  backgroundColor: '#dbeafe',
                  borderRadius: '0.25rem',
                  fontSize: '0.8rem'
                }
              }, question.difficulty || 'Medium')
            ]),
            e('p', {
              key: 'question-text',
              style: { fontSize: '1rem', marginBottom: '1rem', fontWeight: '500' }
            }, question.question),
            e('div', {
              key: 'answer',
              style: { 
                backgroundColor: '#f0f9ff',
                padding: '1rem',
                borderRadius: '0.25rem',
                borderLeft: '4px solid #3b82f6'
              }
            }, [
              e('p', {
                key: 'answer-label',
                style: { fontSize: '0.9rem', fontWeight: 'bold', marginBottom: '0.5rem', color: '#1e40af' }
              }, 'Answer:'),
              e('p', {
                key: 'answer-text',
                style: { fontSize: '0.9rem', color: '#1f2937' }
              }, question.answer)
            ])
          ])
        )
      )
    ])
  ]);
}

// Chat Component
function ChatPage() {
  const [messages, setMessages] = useState([{
    type: 'bot',
    content: 'Hello! I\'m your AI study assistant. How can I help you today?',
    timestamp: new Date().toISOString()
  }]);
  const [inputMessage, setInputMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [currentSyllabus, setCurrentSyllabus] = useState(null);

  useEffect(() => {
    const saved = localStorage.getItem('currentSyllabus');
    if (saved) {
      try {
        setCurrentSyllabus(JSON.parse(saved));
      } catch (error) {
        console.error('Error loading syllabus:', error);
      }
    }
  }, []);

  const sendMessage = async () => {
    if (!inputMessage.trim()) return;

    const userMessage = {
      type: 'user',
      content: inputMessage.trim(),
      timestamp: new Date().toISOString()
    };

    setMessages(prev => [...prev, userMessage]);
    setInputMessage('');
    setIsLoading(true);

    try {
      const response = await fetch('/api/chat/message', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          message: userMessage.content,
          syllabusId: currentSyllabus?.syllabusId,
          userId: 1
        })
      });

      if (response.ok) {
        const result = await response.json();
        const botMessage = {
          type: 'bot',
          content: result.response,
          timestamp: result.timestamp
        };
        setMessages(prev => [...prev, botMessage]);
      } else {
        const error = await response.json();
        const errorMessage = {
          type: 'bot',
          content: `Sorry, I encountered an error: ${error.error}`,
          timestamp: new Date().toISOString()
        };
        setMessages(prev => [...prev, errorMessage]);
      }
    } catch (error) {
      const errorMessage = {
        type: 'bot',
        content: 'Sorry, I\'m having trouble connecting right now. Please try again.',
        timestamp: new Date().toISOString()
      };
      setMessages(prev => [...prev, errorMessage]);
    }

    setIsLoading(false);
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  return e('div', {
    style: {
      backgroundColor: 'white',
      borderRadius: '1rem',
      boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)',
      maxWidth: '800px',
      margin: '0 auto',
      height: '600px',
      display: 'flex',
      flexDirection: 'column'
    }
  }, [
    // Header
    e('div', {
      key: 'header',
      style: {
        padding: '1.5rem',
        borderBottom: '1px solid #e5e7eb',
        textAlign: 'center'
      }
    }, [
      e('div', {
        key: 'icon',
        style: { fontSize: '2rem', marginBottom: '0.5rem' }
      }, '💬'),
      e('h2', {
        key: 'title',
        style: { fontSize: '1.5rem', margin: '0', color: '#1f2937' }
      }, 'AI Study Assistant'),
      currentSyllabus && e('p', {
        key: 'context',
        style: { fontSize: '0.9rem', color: '#6b7280', margin: '0.5rem 0 0 0' }
      }, `Discussing: ${currentSyllabus.fileName}`)
    ]),

    // Messages
    e('div', {
      key: 'messages',
      style: {
        flex: 1,
        padding: '1rem',
        overflowY: 'auto',
        display: 'flex',
        flexDirection: 'column',
        gap: '1rem'
      }
    }, [
      ...messages.map((message, index) =>
        e('div', {
          key: `msg-${index}`,
          style: {
            display: 'flex',
            justifyContent: message.type === 'user' ? 'flex-end' : 'flex-start'
          }
        }, 
          e('div', {
            style: {
              maxWidth: '70%',
              padding: '0.75rem 1rem',
              borderRadius: '1rem',
              backgroundColor: message.type === 'user' ? '#3b82f6' : '#f3f4f6',
              color: message.type === 'user' ? 'white' : '#1f2937'
            }
          }, [
            e('p', {
              key: 'content',
              style: { margin: '0', fontSize: '0.9rem', lineHeight: '1.4' }
            }, message.content),
            e('p', {
              key: 'time',
              style: { 
                margin: '0.5rem 0 0 0', 
                fontSize: '0.7rem', 
                opacity: 0.7,
                textAlign: message.type === 'user' ? 'right' : 'left'
              }
            }, new Date(message.timestamp).toLocaleTimeString([], { 
              hour: '2-digit', 
              minute: '2-digit' 
            }))
          ])
        )
      ),
      
      // Loading indicator
      isLoading && e('div', {
        key: 'loading',
        style: { display: 'flex', justifyContent: 'flex-start' }
      }, 
        e('div', {
          style: {
            backgroundColor: '#f3f4f6',
            padding: '0.75rem 1rem',
            borderRadius: '1rem',
            color: '#6b7280'
          }
        }, '💭 AI is thinking...')
      )
    ]),

    // Input
    e('div', {
      key: 'input',
      style: {
        padding: '1rem',
        borderTop: '1px solid #e5e7eb',
        display: 'flex',
        gap: '0.5rem'
      }
    }, [
      e('input', {
        key: 'text-input',
        type: 'text',
        value: inputMessage,
        onChange: (e) => setInputMessage(e.target.value),
        onKeyPress: handleKeyPress,
        placeholder: currentSyllabus ? 'Ask about your syllabus...' : 'Ask me anything...',
        disabled: isLoading,
        style: {
          flex: 1,
          padding: '0.75rem',
          border: '1px solid #d1d5db',
          borderRadius: '0.5rem',
          outline: 'none'
        }
      }),
      e('button', {
        key: 'send-btn',
        onClick: sendMessage,
        disabled: !inputMessage.trim() || isLoading,
        style: {
          padding: '0.75rem 1.5rem',
          backgroundColor: (!inputMessage.trim() || isLoading) ? '#9ca3af' : '#3b82f6',
          color: 'white',
          border: 'none',
          borderRadius: '0.5rem',
          cursor: (!inputMessage.trim() || isLoading) ? 'not-allowed' : 'pointer'
        }
      }, '📤')
    ])
  ]);
}

// Main App
function App() {
  const [currentPage, setCurrentPage] = useState('dashboard');
  const [currentSyllabus, setCurrentSyllabus] = useState(null);
  const [user] = useState({ id: 1, name: 'Student' });

  useEffect(() => {
    const saved = localStorage.getItem('currentSyllabus');
    if (saved) {
      try {
        setCurrentSyllabus(JSON.parse(saved));
      } catch (error) {
        console.error('Error loading saved syllabus:', error);
      }
    }
  }, []);

  return e('div', {
    style: {
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      fontFamily: 'Arial, sans-serif'
    }
  }, [
    // Header
    e('header', {
      key: 'header',
      style: {
        backgroundColor: 'white',
        boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)',
        position: 'sticky',
        top: 0,
        zIndex: 50
      }
    },
      e('div', {
        style: {
          maxWidth: '1200px',
          margin: '0 auto',
          padding: '0 1rem'
        }
      },
        e('div', {
          style: {
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            height: '4rem'
          }
        }, [
          // Logo
          e('div', {
            key: 'logo',
            style: {
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem'
            }
          }, [
            e('span', {
              key: 'icon',
              style: { fontSize: '2rem' }
            }, '📚'),
            e('h1', {
              key: 'title',
              style: {
                fontSize: '1.25rem',
                fontWeight: 'bold',
                color: '#1f2937',
                margin: 0
              }
            }, 'StudyAI Assistant')
          ]),

          // Navigation
          e('nav', {
            key: 'nav',
            style: {
              display: 'flex',
              gap: '1rem'
            }
          },
            [
              { id: 'dashboard', name: 'Dashboard', icon: '🏠' },
              { id: 'upload', name: 'Upload', icon: '📤' },
              { id: 'schedule', name: 'Schedule', icon: '📅' },
              { id: 'questions', name: 'Questions', icon: '❓' },
              { id: 'chat', name: 'Chat', icon: '💬' }
            ].map(item =>
              e('button', {
                key: item.id,
                onClick: () => setCurrentPage(item.id),
                style: {
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.25rem',
                  padding: '0.5rem 1rem',
                  border: 'none',
                  borderRadius: '0.5rem',
                  backgroundColor: currentPage === item.id ? '#3b82f6' : '#f3f4f6',
                  color: currentPage === item.id ? 'white' : '#6b7280',
                  cursor: 'pointer',
                  fontSize: '0.875rem',
                  fontWeight: '500',
                  transition: 'all 0.2s'
                }
              }, [
                e('span', { key: 'icon' }, item.icon),
                e('span', { key: 'name' }, item.name)
              ])
            )
          ),

          // Greeting
          e('div', {
            key: 'greeting',
            style: {
              color: '#6b7280',
              fontSize: '0.875rem'
            }
          }, `Hello, ${user.name}! 👋`)
        ])
      )
    ),

    // Main Content
    e('main', {
      key: 'main',
      style: {
        maxWidth: '1200px',
        margin: '0 auto',
        padding: '2rem 1rem',
        minHeight: 'calc(100vh - 80px)'
      }
    }, getCurrentPageContent(currentPage, currentSyllabus))
  ]);
}

function getCurrentPageContent(currentPage, currentSyllabus) {
  switch(currentPage) {
    case 'dashboard':
      return e('div', {
        style: {
          backgroundColor: 'white',
          borderRadius: '1rem',
          padding: '2rem',
          boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)'
        }
      }, [
        e('div', {
          key: 'welcome',
          style: { textAlign: 'center', marginBottom: '3rem' }
        }, [
          e('h1', {
            key: 'title',
            style: {
              fontSize: '3rem',
              fontWeight: 'bold',
              color: '#1f2937',
              margin: '0 0 1rem 0'
            }
          }, 'Welcome to StudyAI Assistant! 🎉'),
          e('p', {
            key: 'subtitle',
            style: {
              color: '#6b7280',
              fontSize: '1.125rem',
              margin: 0
            }
          }, 'Your AI-powered study companion is ready to help you succeed')
        ]),

        // Current Syllabus Status
        currentSyllabus ? 
          e('div', {
            key: 'syllabus-status',
            style: {
              backgroundColor: '#eff6ff',
              border: '1px solid #bfdbfe',
              borderRadius: '0.75rem',
              padding: '1.5rem',
              marginBottom: '3rem'
            }
          }, [
            e('h3', {
              key: 'status-title',
              style: { color: '#1e40af', marginBottom: '0.5rem', fontSize: '1.1rem' }
            }, '📚 Current Syllabus'),
            e('p', {
              key: 'file-name',
              style: { color: '#1e40af', fontWeight: '500' }
            }, currentSyllabus.fileName),
            e('p', {
              key: 'upload-date',
              style: { color: '#3730a3', fontSize: '0.9rem', margin: '0.5rem 0' }
            }, `Uploaded: ${new Date(currentSyllabus.uploadedAt).toLocaleDateString()}`),
            currentSyllabus.analysis && e('p', {
              key: 'analysis',
              style: { color: '#3730a3', fontSize: '0.9rem' }
            }, `Topics found: ${currentSyllabus.analysis.topics?.length || 0}`)
          ]) :
          e('div', {
            key: 'no-syllabus',
            style: {
              backgroundColor: '#fef3c7',
              border: '1px solid #fbbf24',
              borderRadius: '0.75rem',
              padding: '1.5rem',
              marginBottom: '3rem',
              textAlign: 'center'
            }
          }, [
            e('h3', {
              key: 'no-syl-title',
              style: { color: '#92400e', marginBottom: '0.5rem' }
            }, '📄 No Syllabus Uploaded'),
            e('p', {
              key: 'no-syl-desc',
              style: { color: '#92400e' }
            }, 'Upload your course syllabus to unlock AI-powered study features!')
          ]),

        // Stats
        e('div', {
          key: 'stats',
          style: {
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
            gap: '1.5rem',
            marginBottom: '2rem'
          }
        },
          [
            { label: 'Study Hours', value: '24', icon: '⏰' },
            { label: 'Questions Solved', value: '156', icon: '🎯' },
            { label: 'Progress', value: '67%', icon: '📈' }
          ].map((stat, index) =>
            e('div', {
              key: index,
              style: {
                backgroundColor: '#f8fafc',
                padding: '1.5rem',
                borderRadius: '0.5rem',
                textAlign: 'center',
                border: '2px solid #e2e8f0'
              }
            }, [
              e('div', {
                key: 'icon',
                style: { fontSize: '2rem', marginBottom: '0.5rem' }
              }, stat.icon),
              e('p', {
                key: 'label',
                style: {
                  fontSize: '0.875rem',
                  color: '#6b7280',
                  margin: '0 0 0.5rem 0'
                }
              }, stat.label),
              e('p', {
                key: 'value',
                style: {
                  fontSize: '1.5rem',
                  fontWeight: 'bold',
                  color: '#3b82f6',
                  margin: 0
                }
              }, stat.value)
            ])
          )
        ),

        // Quick Actions
        e('div', {
          key: 'actions'
        }, [
          e('h3', {
            key: 'title',
            style: {
              fontSize: '1.25rem',
              marginBottom: '1rem',
              color: '#1f2937'
            }
          }, '🚀 Quick Actions'),
          e('div', {
            key: 'grid',
            style: {
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
              gap: '1rem'
            }
          },
            [
              { title: 'Upload Syllabus', icon: '📄', desc: 'Add your course materials' },
              { title: 'Generate Schedule', icon: '📅', desc: 'AI study planning' },
              { title: 'Practice Questions', icon: '❓', desc: 'Test your knowledge' },
              { title: 'Chat with AI', icon: '💬', desc: 'Get instant help' }
            ].map((action, index) =>
              e('div', {
                key: index,
                style: {
                  padding: '1rem',
                  textAlign: 'center',
                  border: '2px solid #e5e7eb',
                  borderRadius: '0.5rem',
                  cursor: 'pointer',
                  backgroundColor: '#fafafa',
                  transition: 'all 0.2s'
                }
              }, [
                e('div', {
                  key: 'icon',
                  style: { fontSize: '1.5rem', marginBottom: '0.5rem' }
                }, action.icon),
                e('div', {
                  key: 'title',
                  style: { fontSize: '0.875rem', fontWeight: '500', marginBottom: '0.25rem' }
                }, action.title),
                e('div', {
                  key: 'desc',
                  style: { fontSize: '0.75rem', color: '#6b7280' }
                }, action.desc)
              ])
            )
          )
        ])
      ]);

    case 'upload':
      return React.createElement(UploadPage);

    case 'schedule':
      return React.createElement(SchedulePage);

    case 'questions':
      return React.createElement(QuestionsPage);

    case 'chat':
      return React.createElement(ChatPage);

    default:
      return e('div', {
        style: { textAlign: 'center', padding: '2rem', color: 'white' }
      }, 'Page not found');
  }
}

export default App;