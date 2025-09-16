const fs = require('fs');
const pdf = require('pdf-parse');

class PDFProcessor {
  static async extractText(filePath) {
    try {
      const dataBuffer = fs.readFileSync(filePath);
      const data = await pdf(dataBuffer);
      
      // Clean and format the extracted text
      let cleanText = data.text
        .replace(/\s+/g, ' ') // Replace multiple spaces with single space
        .replace(/\n+/g, '\n') // Replace multiple newlines with single newline
        .trim();

      return {
        text: cleanText,
        numPages: data.numpages,
        info: data.info,
        metadata: data.metadata
      };
    } catch (error) {
      console.error('Error processing PDF:', error);
      throw new Error('Failed to process PDF file');
    }
  }

  static async analyzeSyllabus(text) {
    try {
      // Basic syllabus analysis
      const topics = this.extractTopics(text);
      const structure = this.analyzeSyllabusStructure(text);
      
      return {
        topics,
        structure,
        wordCount: text.split(' ').length,
        estimatedStudyTime: this.estimateStudyTime(text)
      };
    } catch (error) {
      console.error('Error analyzing syllabus:', error);
      throw new Error('Failed to analyze syllabus content');
    }
  }

  static extractTopics(text) {
    // Simple topic extraction using common patterns
    const topicPatterns = [
      /chapter\s+\d+[:\-\s]+([^\n]+)/gi,
      /unit\s+\d+[:\-\s]+([^\n]+)/gi,
      /topic\s+\d+[:\-\s]+([^\n]+)/gi,
      /\d+\.\s+([^\n]+)/gi,
      /•\s+([^\n]+)/gi
    ];

    const topics = [];
    
    topicPatterns.forEach(pattern => {
      const matches = text.match(pattern);
      if (matches) {
        matches.forEach(match => {
          const topic = match.replace(/^(chapter|unit|topic|\d+\.|\•)\s*/i, '').trim();
          if (topic.length > 5 && topic.length < 100) {
            topics.push(topic);
          }
        });
      }
    });

    // Remove duplicates and return unique topics
    return [...new Set(topics)];
  }

  static analyzeSyllabusStructure(text) {
    const lines = text.split('\n').filter(line => line.trim().length > 0);
    
    return {
      totalLines: lines.length,
      hasChapters: /chapter\s+\d+/i.test(text),
      hasUnits: /unit\s+\d+/i.test(text),
      hasObjectives: /objective|goal|aim/i.test(text),
      hasAssessment: /exam|test|assignment|assessment/i.test(text),
      hasTimeline: /week|month|semester|quarter/i.test(text)
    };
  }

  static estimateStudyTime(text) {
    const wordCount = text.split(' ').length;
    // Rough estimate: 200 words per minute reading, 3x for studying
    const readingTimeMinutes = Math.ceil(wordCount / 200);
    const studyTimeMinutes = readingTimeMinutes * 3;
    
    return {
      readingTime: readingTimeMinutes,
      estimatedStudyTime: studyTimeMinutes,
      recommendedSessions: Math.ceil(studyTimeMinutes / 60) // 1-hour sessions
    };
  }
}

module.exports = PDFProcessor;