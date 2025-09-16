// Local AI Agent - No External APIs Required
// Replace your backend/utils/aiService.js with this

const fs = require('fs');
const path = require('path');

class LocalAIAgent {
  constructor() {
    this.isEnabled = true;
    this.syllabusParsing = new SyllabusParser();
    this.scheduleGenerator = new ScheduleGenerator();
    this.questionGenerator = new QuestionGenerator();
    this.chatAgent = new ChatAgent();
    
    console.log('✅ Local AI Agent initialized successfully');
  }

  async generateStudySchedule(syllabusContent, preferences = {}) {
    try {
      // Parse syllabus content to extract topics and structure
      const parsedSyllabus = this.syllabusParsing.extractTopicsAndStructure(syllabusContent);
      
      // Generate schedule based on parsed content
      const schedule = this.scheduleGenerator.createSchedule(parsedSyllabus, preferences);
      
      return schedule;
    } catch (error) {
      console.error('Error generating study schedule:', error);
      throw new Error('Failed to generate study schedule');
    }
  }

  async generateQuestions(syllabusContent, options = {}) {
    try {
      const parsedSyllabus = this.syllabusParsing.extractTopicsAndStructure(syllabusContent);
      const questions = this.questionGenerator.generateFromContent(parsedSyllabus, options);
      
      return questions;
    } catch (error) {
      console.error('Error generating questions:', error);
      throw new Error('Failed to generate questions');
    }
  }

  async chatResponse(message, context = "") {
    try {
      return this.chatAgent.processMessage(message, context);
    } catch (error) {
      console.error('Error generating chat response:', error);
      return "I'm having trouble processing your request. Please try rephrasing your question.";
    }
  }
}

// Syllabus Parser Class
class SyllabusParser {
  extractTopicsAndStructure(content) {
    const topics = this.extractTopics(content);
    const chapters = this.extractChapters(content);
    const objectives = this.extractObjectives(content);
    const timeline = this.extractTimeline(content);
    
    return {
      topics,
      chapters,
      objectives,
      timeline,
      content: content,
      wordCount: content.split(' ').length,
      difficulty: this.assessDifficulty(content)
    };
  }

  extractTopics(content) {
    const topicPatterns = [
      /(?:topic|chapter|unit|lesson)\s*\d*[:\-\s]*([^\n\.]+)/gi,
      /\d+\.\s*([^\n\.]+)/g,
      /•\s*([^\n]+)/g,
      /(?:study|learn|understand)\s+([^\n\.]+)/gi
    ];

    const topics = new Set();
    
    topicPatterns.forEach(pattern => {
      const matches = content.match(pattern);
      if (matches) {
        matches.forEach(match => {
          const topic = match
            .replace(/^(topic|chapter|unit|lesson|\d+\.|•|study|learn|understand)\s*/i, '')
            .trim();
          
          if (topic.length > 5 && topic.length < 100) {
            topics.add(topic);
          }
        });
      }
    });

    return Array.from(topics).slice(0, 20); // Limit to 20 topics
  }

  extractChapters(content) {
    const chapterPattern = /chapter\s+(\d+)[:\-\s]*([^\n]+)/gi;
    const chapters = [];
    let match;
    
    while ((match = chapterPattern.exec(content)) !== null) {
      chapters.push({
        number: match[1],
        title: match[2].trim()
      });
    }
    
    return chapters;
  }

  extractObjectives(content) {
    const objectivePatterns = [
      /(?:objective|goal|aim)[s]?[:\-\s]*([^\n]+)/gi,
      /(?:student[s]?\s+will|learn[ers]?\s+will|you\s+will)[:\-\s]*([^\n]+)/gi
    ];

    const objectives = [];
    objectivePatterns.forEach(pattern => {
      const matches = content.match(pattern);
      if (matches) {
        objectives.push(...matches.map(m => m.replace(/^[^:]*[:\-]\s*/, '').trim()));
      }
    });

    return objectives.slice(0, 10);
  }

  extractTimeline(content) {
    const timelinePattern = /(?:week|month|semester|quarter)\s+\d+/gi;
    const timeline = content.match(timelinePattern) || [];
    
    return timeline.map(t => t.toLowerCase());
  }

  assessDifficulty(content) {
    const complexWords = ['advanced', 'complex', 'sophisticated', 'intricate', 'comprehensive'];
    const basicWords = ['introduction', 'basic', 'fundamental', 'elementary', 'overview'];
    
    const complexCount = complexWords.filter(word => 
      content.toLowerCase().includes(word)).length;
    const basicCount = basicWords.filter(word => 
      content.toLowerCase().includes(word)).length;
    
    if (complexCount > basicCount) return 'advanced';
    if (basicCount > complexCount) return 'beginner';
    return 'intermediate';
  }
}

// Schedule Generator Class
class ScheduleGenerator {
  createSchedule(parsedSyllabus, preferences) {
    const { dailyHours = 2, daysPerWeek = 5, difficulty = 'medium', examDate } = preferences;
    const totalTopics = parsedSyllabus.topics.length;
    
    // Calculate study duration
    const weeksNeeded = Math.max(4, Math.ceil(totalTopics / (daysPerWeek * 0.7)));
    const topicsPerWeek = Math.ceil(totalTopics / weeksNeeded);
    
    const schedule = {
      totalWeeks: weeksNeeded,
      weeklySchedule: [],
      milestones: this.generateMilestones(weeksNeeded),
      studyStrategy: this.generateStudyStrategy(parsedSyllabus.difficulty, difficulty),
      message: `📚 Personalized schedule created from your syllabus content!`
    };

    // Generate weekly breakdown
    for (let week = 1; week <= weeksNeeded; week++) {
      const weekTopics = this.getTopicsForWeek(parsedSyllabus.topics, week, topicsPerWeek);
      const weekSchedule = {
        week: week,
        topics: weekTopics,
        dailyTasks: this.generateDailyTasks(weekTopics, dailyHours, daysPerWeek),
        goals: this.generateWeeklyGoals(weekTopics, week),
        assessments: this.generateAssessments(weekTopics, week, weeksNeeded)
      };
      
      schedule.weeklySchedule.push(weekSchedule);
    }

    return schedule;
  }

  getTopicsForWeek(allTopics, weekNumber, topicsPerWeek) {
    const startIndex = (weekNumber - 1) * topicsPerWeek;
    return allTopics.slice(startIndex, startIndex + topicsPerWeek);
  }

  generateDailyTasks(topics, dailyHours, daysPerWeek) {
    const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
    const studyDays = days.slice(0, daysPerWeek);
    
    const taskTypes = [
      'Read and take notes',
      'Practice exercises',
      'Review and summarize',
      'Create mind maps',
      'Self-assessment quiz',
      'Group study/discussion',
      'Application exercises'
    ];

    return studyDays.map((day, index) => {
      const topicForDay = topics[index % topics.length];
      const tasksForDay = [
        `Study: ${topicForDay}`,
        taskTypes[index % taskTypes.length],
        index === studyDays.length - 1 ? 'Weekly review' : 'Prepare for next topic'
      ];

      return {
        day: day,
        tasks: tasksForDay,
        duration: `${dailyHours} hours`,
        focus: topicForDay
      };
    });
  }

  generateWeeklyGoals(topics, weekNumber) {
    const goals = [
      `Master the fundamentals of: ${topics.slice(0, 2).join(', ')}`,
      `Complete all reading materials for covered topics`,
      `Practice key concepts through exercises`
    ];

    if (weekNumber === 1) {
      goals.push('Establish effective study routine');
    } else if (weekNumber > 2) {
      goals.push('Connect new topics with previous learning');
    }

    return goals;
  }

  generateAssessments(topics, week, totalWeeks) {
    const assessments = [];
    
    if (week === Math.ceil(totalWeeks / 2)) {
      assessments.push('Mid-term review and self-assessment');
    }
    
    if (week === totalWeeks) {
      assessments.push('Final comprehensive review');
      assessments.push('Practice exam simulation');
    } else {
      assessments.push('Weekly quiz on covered topics');
    }

    return assessments;
  }

  generateMilestones(totalWeeks) {
    const milestones = [
      {
        week: Math.ceil(totalWeeks * 0.25),
        milestone: 'Foundation Complete',
        assessment: 'Basic concepts mastery check'
      },
      {
        week: Math.ceil(totalWeeks * 0.5),
        milestone: 'Mid-point Review',
        assessment: 'Comprehensive mid-term assessment'
      },
      {
        week: Math.ceil(totalWeeks * 0.75),
        milestone: 'Advanced Topics',
        assessment: 'Application and synthesis exercises'
      },
      {
        week: totalWeeks,
        milestone: 'Exam Preparation',
        assessment: 'Final review and mock exams'
      }
    ];

    return milestones.filter(m => m.week <= totalWeeks);
  }

  generateStudyStrategy(contentDifficulty, userPreference) {
    const strategies = {
      beginner: [
        'Start with overview and basics',
        'Use visual aids and diagrams',
        'Practice with simple examples',
        'Regular review sessions'
      ],
      intermediate: [
        'Balance theory with application',
        'Create concept connections',
        'Use active recall techniques',
        'Peer discussion and explanation'
      ],
      advanced: [
        'Deep analytical thinking',
        'Cross-topic synthesis',
        'Original problem solving',
        'Teaching others concepts'
      ]
    };

    return strategies[contentDifficulty] || strategies.intermediate;
  }
}

// Question Generator Class
class QuestionGenerator {
  generateFromContent(parsedSyllabus, options = {}) {
    const { count = 10, difficulty = 'mixed' } = options;
    const questions = [];
    const { topics, chapters, objectives } = parsedSyllabus;

    // Generate different types of questions
    const questionTypes = ['multiple-choice', 'short-answer', 'essay'];
    const difficulties = difficulty === 'mixed' ? ['easy', 'medium', 'hard'] : [difficulty];

    for (let i = 0; i < count; i++) {
      const topic = topics[i % topics.length];
      const questionType = questionTypes[i % questionTypes.length];
      const questionDifficulty = difficulties[i % difficulties.length];

      const question = this.generateQuestionForTopic(topic, questionType, questionDifficulty);
      questions.push(question);
    }

    return questions;
  }

  generateQuestionForTopic(topic, type, difficulty) {
    const questionTemplates = {
      'multiple-choice': {
        easy: [
          `What is the main concept of ${topic}?`,
          `Which of the following best describes ${topic}?`,
          `${topic} is primarily concerned with:`
        ],
        medium: [
          `How does ${topic} relate to other concepts in the course?`,
          `What are the key applications of ${topic}?`,
          `Which factor most influences ${topic}?`
        ],
        hard: [
          `Analyze the implications of ${topic} in complex scenarios.`,
          `Compare and contrast ${topic} with related concepts.`,
          `Evaluate the effectiveness of ${topic} in different contexts.`
        ]
      },
      'short-answer': {
        easy: [
          `Define ${topic} in your own words.`,
          `List three key features of ${topic}.`,
          `Explain the basic purpose of ${topic}.`
        ],
        medium: [
          `Describe the process involved in ${topic}.`,
          `Explain how ${topic} impacts the broader field.`,
          `What are the advantages and disadvantages of ${topic}?`
        ],
        hard: [
          `Critically analyze the role of ${topic} in modern applications.`,
          `Discuss the evolution and future prospects of ${topic}.`,
          `Examine the ethical implications of ${topic}.`
        ]
      },
      'essay': {
        easy: [
          `Write an overview of ${topic} covering its main points.`,
          `Discuss the importance of understanding ${topic}.`,
          `Explain ${topic} to someone unfamiliar with the subject.`
        ],
        medium: [
          `Analyze the relationship between ${topic} and its applications.`,
          `Discuss the challenges and solutions related to ${topic}.`,
          `Compare different approaches to ${topic}.`
        ],
        hard: [
          `Develop an argument for or against a specific aspect of ${topic}.`,
          `Synthesize multiple perspectives on ${topic} into a coherent analysis.`,
          `Propose innovations or improvements related to ${topic}.`
        ]
      }
    };

    const templates = questionTemplates[type][difficulty];
    const questionText = templates[Math.floor(Math.random() * templates.length)];
    
    const question = {
      question: questionText,
      type: type,
      difficulty: difficulty,
      topic: topic,
      answer: this.generateAnswer(questionText, type, topic),
      explanation: `This question tests your understanding of ${topic} at a ${difficulty} level.`
    };

    if (type === 'multiple-choice') {
      question.options = this.generateMultipleChoiceOptions(topic);
    }

    return question;
  }

  generateAnswer(question, type, topic) {
    if (type === 'multiple-choice') {
      return 'Option A'; // In a real implementation, this would be more sophisticated
    }

    const answerTemplates = [
      `${topic} involves understanding key concepts and their applications in the field.`,
      `The main aspects of ${topic} include theoretical foundations and practical implementations.`,
      `To properly understand ${topic}, one must consider its context, applications, and implications.`,
      `${topic} represents an important area of study with significant practical relevance.`
    ];

    return answerTemplates[Math.floor(Math.random() * answerTemplates.length)];
  }

  generateMultipleChoiceOptions(topic) {
    return [
      `Core principles and applications of ${topic}`,
      `Secondary aspects related to ${topic}`,
      `Unrelated concepts outside ${topic}`,
      `Advanced theories beyond ${topic}`
    ];
  }
}

// Chat Agent Class
class ChatAgent {
  constructor() {
    this.responses = new ResponseGenerator();
    this.contextAnalyzer = new ContextAnalyzer();
  }

  processMessage(message, context = "") {
    const intent = this.analyzeIntent(message);
    const contextInfo = this.contextAnalyzer.analyze(context);
    
    return this.responses.generateResponse(message, intent, contextInfo);
  }

  analyzeIntent(message) {
    const lowerMessage = message.toLowerCase();
    
    if (lowerMessage.includes('schedule') || lowerMessage.includes('plan') || lowerMessage.includes('study time')) {
      return 'schedule_help';
    }
    
    if (lowerMessage.includes('question') || lowerMessage.includes('quiz') || lowerMessage.includes('test')) {
      return 'question_help';
    }
    
    if (lowerMessage.includes('explain') || lowerMessage.includes('what is') || lowerMessage.includes('define')) {
      return 'explanation';
    }
    
    if (lowerMessage.includes('how') || lowerMessage.includes('method') || lowerMessage.includes('approach')) {
      return 'methodology';
    }
    
    if (lowerMessage.includes('help') || lowerMessage.includes('stuck') || lowerMessage.includes('confused')) {
      return 'general_help';
    }

    return 'general_conversation';
  }
}

class ContextAnalyzer {
  analyze(context) {
    if (!context) return { hasContext: false };
    
    const topics = this.extractTopics(context);
    const difficulty = this.assessDifficulty(context);
    
    return {
      hasContext: true,
      topics: topics,
      difficulty: difficulty,
      wordCount: context.split(' ').length
    };
  }

  extractTopics(context) {
    // Similar logic to SyllabusParser
    const words = context.toLowerCase().split(/\W+/);
    const importantWords = words.filter(word => 
      word.length > 4 && 
      !['that', 'this', 'with', 'have', 'will', 'been', 'from', 'they', 'were', 'said'].includes(word)
    );
    
    return importantWords.slice(0, 10);
  }

  assessDifficulty(context) {
    const complexIndicators = ['advanced', 'complex', 'sophisticated', 'analysis', 'synthesis'];
    const basicIndicators = ['basic', 'introduction', 'overview', 'simple', 'fundamental'];
    
    const complexCount = complexIndicators.filter(word => 
      context.toLowerCase().includes(word)).length;
    const basicCount = basicIndicators.filter(word => 
      context.toLowerCase().includes(word)).length;
    
    if (complexCount > basicCount) return 'advanced';
    if (basicCount > complexCount) return 'basic';
    return 'intermediate';
  }
}

class ResponseGenerator {
  generateResponse(message, intent, contextInfo) {
    const responses = {
      schedule_help: [
        "I can help you create an effective study schedule! Based on your syllabus content, I recommend breaking down topics into manageable daily sessions.",
        "For better scheduling, consider your peak learning hours and balance different types of study activities throughout the week.",
        "A good study schedule should include regular review sessions, practice time, and breaks. What specific aspect would you like help with?"
      ],
      
      question_help: [
        "I can generate practice questions based on your syllabus content. These will help you test your understanding of key concepts.",
        "Practice questions are a great way to reinforce learning. I can create different types - multiple choice, short answer, and essay questions.",
        "Regular self-testing through questions improves retention. Would you like me to focus on any particular topics?"
      ],
      
      explanation: [
        "I'd be happy to explain concepts from your study material. Based on your syllabus, I can break down complex topics into understandable parts.",
        "Understanding concepts thoroughly is key to academic success. I can provide explanations tailored to your course content.",
        "Let me help clarify that concept for you using examples from your course material."
      ],
      
      methodology: [
        "There are several effective study methods I can recommend based on your course content and learning style.",
        "The best approach depends on the subject matter and your personal preferences. I can suggest techniques specific to your syllabus.",
        "Effective studying involves active engagement with the material. I can guide you through proven methods."
      ],
      
      general_help: [
        "I'm here to help with your studies! I can assist with scheduling, generating questions, explaining concepts, and study strategies.",
        "Don't worry, studying can be challenging but with the right approach, you can succeed. What specific area needs attention?",
        "I'm your AI study assistant. I can help break down your coursework into manageable parts and create effective study plans."
      ],
      
      general_conversation: [
        "I'm here to support your learning journey. Feel free to ask about any aspect of your studies.",
        "How can I assist you with your coursework today?",
        "I'm ready to help you tackle your study challenges. What would you like to work on?"
      ]
    };

    const responseOptions = responses[intent] || responses.general_conversation;
    let response = responseOptions[Math.floor(Math.random() * responseOptions.length)];

    // Add context-specific information if available
    if (contextInfo.hasContext && contextInfo.topics.length > 0) {
      response += ` I notice you're working with topics like: ${contextInfo.topics.slice(0, 3).join(', ')}.`;
    }

    return response;
  }
}

module.exports = LocalAIAgent;