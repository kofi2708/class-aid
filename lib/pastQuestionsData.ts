// Past Questions Data Store
// This file serves as a centralized data store for past questions
// In production, this would be replaced with database calls

export type QuestionType = 'objective' | 'essay' | 'practical';

export interface Topic {
  id: string;
  title: string;
  icon: string;
  questionsCount: number;
  yearsAvailable: string[];
  subjectSlug: string;
  questionType: QuestionType;
}

export interface Question {
  id: string;
  topicId: string;
  year: string;
  questionNumber: string;
  questionText: string;
  options?: string[];
  solution: {
    steps: string[];
    finalAnswer: string;
    explanation: string;
  };
  videoUrl: string;
  videoDuration: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  marks: number;
}

// Topics data store
let topicsData: Record<string, Topic[]> = {
  'elective-mathematics': [
    // Objective Questions
    { id: 'sets', title: 'Sets and Operations', icon: '∩', questionsCount: 25, yearsAvailable: ['2018', '2019', '2020', '2021', '2022', '2023'], subjectSlug: 'elective-mathematics', questionType: 'objective' },
    { id: 'algebra', title: 'Algebraic Expressions', icon: 'x', questionsCount: 32, yearsAvailable: ['2018', '2019', '2020', '2021', '2022', '2023'], subjectSlug: 'elective-mathematics', questionType: 'objective' },
    { id: 'quadratics', title: 'Quadratic Functions', icon: '∪', questionsCount: 28, yearsAvailable: ['2018', '2019', '2020', '2021', '2022', '2023'], subjectSlug: 'elective-mathematics', questionType: 'objective' },
    { id: 'trigonometry-obj', title: 'Trigonometry', icon: 'θ', questionsCount: 36, yearsAvailable: ['2018', '2019', '2020', '2021', '2022', '2023'], subjectSlug: 'elective-mathematics', questionType: 'objective' },
    { id: 'calculus-obj', title: 'Differentiation', icon: '∂', questionsCount: 42, yearsAvailable: ['2018', '2019', '2020', '2021', '2022', '2023'], subjectSlug: 'elective-mathematics', questionType: 'objective' },
    { id: 'statistics', title: 'Statistics', icon: 'σ', questionsCount: 28, yearsAvailable: ['2018', '2019', '2020', '2021', '2022', '2023'], subjectSlug: 'elective-mathematics', questionType: 'objective' },
    // Essay Questions
    { id: 'calculus-essay', title: 'Differentiation', icon: '∂', questionsCount: 43, yearsAvailable: ['2018', '2019', '2020', '2021', '2022', '2023'], subjectSlug: 'elective-mathematics', questionType: 'essay' },
    { id: 'integration', title: 'Integration', icon: '∫', questionsCount: 68, yearsAvailable: ['2018', '2019', '2020', '2021', '2022', '2023'], subjectSlug: 'elective-mathematics', questionType: 'essay' },
    { id: 'sequences', title: 'Sequences and Series', icon: 'Σ', questionsCount: 54, yearsAvailable: ['2018', '2019', '2020', '2021', '2022', '2023'], subjectSlug: 'elective-mathematics', questionType: 'essay' },
    { id: 'trigonometry-essay', title: 'Trigonometry', icon: 'θ', questionsCount: 36, yearsAvailable: ['2018', '2019', '2020', '2021', '2022', '2023'], subjectSlug: 'elective-mathematics', questionType: 'essay' },
    { id: 'probability', title: 'Probability', icon: 'P', questionsCount: 52, yearsAvailable: ['2018', '2019', '2020', '2021', '2022', '2023'], subjectSlug: 'elective-mathematics', questionType: 'essay' },
    { id: 'vectors', title: 'Vectors', icon: '→', questionsCount: 42, yearsAvailable: ['2018', '2019', '2020', '2021', '2022', '2023'], subjectSlug: 'elective-mathematics', questionType: 'essay' },
    { id: 'matrices', title: 'Matrices', icon: '▢', questionsCount: 38, yearsAvailable: ['2018', '2019', '2020', '2021', '2022', '2023'], subjectSlug: 'elective-mathematics', questionType: 'essay' },
    { id: 'coordinate', title: 'Coordinate Geometry', icon: '◎', questionsCount: 65, yearsAvailable: ['2018', '2019', '2020', '2021', '2022', '2023'], subjectSlug: 'elective-mathematics', questionType: 'essay' },
  ],
  'core-mathematics': [
    // Objective Questions
    { id: 'number-bases', title: 'Number Bases', icon: '2', questionsCount: 20, yearsAvailable: ['2018', '2019', '2020', '2021', '2022', '2023'], subjectSlug: 'core-mathematics', questionType: 'objective' },
    { id: 'sets-cm', title: 'Sets', icon: '∩', questionsCount: 22, yearsAvailable: ['2018', '2019', '2020', '2021', '2022', '2023'], subjectSlug: 'core-mathematics', questionType: 'objective' },
    { id: 'fractions', title: 'Fractions & Decimals', icon: '½', questionsCount: 25, yearsAvailable: ['2018', '2019', '2020', '2021', '2022', '2023'], subjectSlug: 'core-mathematics', questionType: 'objective' },
    { id: 'percentages', title: 'Percentages', icon: '%', questionsCount: 20, yearsAvailable: ['2018', '2019', '2020', '2021', '2022', '2023'], subjectSlug: 'core-mathematics', questionType: 'objective' },
    { id: 'ratios', title: 'Ratios & Proportions', icon: ':', questionsCount: 22, yearsAvailable: ['2018', '2019', '2020', '2021', '2022', '2023'], subjectSlug: 'core-mathematics', questionType: 'objective' },
    // Essay Questions
    { id: 'algebraic-expressions', title: 'Algebraic Expressions', icon: 'x', questionsCount: 55, yearsAvailable: ['2018', '2019', '2020', '2021', '2022', '2023'], subjectSlug: 'core-mathematics', questionType: 'essay' },
    { id: 'linear-equations', title: 'Linear Equations', icon: '=', questionsCount: 48, yearsAvailable: ['2018', '2019', '2020', '2021', '2022', '2023'], subjectSlug: 'core-mathematics', questionType: 'essay' },
    { id: 'geometry', title: 'Plane Geometry', icon: '△', questionsCount: 60, yearsAvailable: ['2018', '2019', '2020', '2021', '2022', '2023'], subjectSlug: 'core-mathematics', questionType: 'essay' },
    { id: 'mensuration', title: 'Mensuration', icon: '□', questionsCount: 52, yearsAvailable: ['2018', '2019', '2020', '2021', '2022', '2023'], subjectSlug: 'core-mathematics', questionType: 'essay' },
    { id: 'trigonometry-cm', title: 'Trigonometry', icon: 'θ', questionsCount: 45, yearsAvailable: ['2018', '2019', '2020', '2021', '2022', '2023'], subjectSlug: 'core-mathematics', questionType: 'essay' },
  ],
  'integrated-science': [
    // Objective Questions
    { id: 'living-things-obj', title: 'Diversity of Living Things', icon: '🌿', questionsCount: 22, yearsAvailable: ['2018', '2019', '2020', '2021', '2022', '2023'], subjectSlug: 'integrated-science', questionType: 'objective' },
    { id: 'cells-obj', title: 'Cells', icon: '⬡', questionsCount: 18, yearsAvailable: ['2018', '2019', '2020', '2021', '2022', '2023'], subjectSlug: 'integrated-science', questionType: 'objective' },
    { id: 'matter-obj', title: 'Matter', icon: '◉', questionsCount: 25, yearsAvailable: ['2018', '2019', '2020', '2021', '2022', '2023'], subjectSlug: 'integrated-science', questionType: 'objective' },
    { id: 'energy-obj', title: 'Energy', icon: '⚡', questionsCount: 28, yearsAvailable: ['2018', '2019', '2020', '2021', '2022', '2023'], subjectSlug: 'integrated-science', questionType: 'objective' },
    // Essay Questions
    { id: 'living-things', title: 'Diversity of Living Things', icon: '🌿', questionsCount: 18, yearsAvailable: ['2018', '2019', '2020', '2021', '2022', '2023'], subjectSlug: 'integrated-science', questionType: 'essay' },
    { id: 'cells', title: 'Cells', icon: '⬡', questionsCount: 17, yearsAvailable: ['2018', '2019', '2020', '2021', '2022', '2023'], subjectSlug: 'integrated-science', questionType: 'essay' },
    { id: 'matter', title: 'Matter', icon: '◉', questionsCount: 20, yearsAvailable: ['2018', '2019', '2020', '2021', '2022', '2023'], subjectSlug: 'integrated-science', questionType: 'essay' },
    { id: 'energy', title: 'Energy', icon: '⚡', questionsCount: 22, yearsAvailable: ['2018', '2019', '2020', '2021', '2022', '2023'], subjectSlug: 'integrated-science', questionType: 'essay' },
  ],
  'elective-physics': [
    // Objective Questions
    { id: 'mechanics-obj', title: 'Mechanics', icon: '⚙', questionsCount: 32, yearsAvailable: ['2018', '2019', '2020', '2021', '2022', '2023'], subjectSlug: 'elective-physics', questionType: 'objective' },
    { id: 'waves-obj', title: 'Waves', icon: '〰', questionsCount: 24, yearsAvailable: ['2018', '2019', '2020', '2021', '2022', '2023'], subjectSlug: 'elective-physics', questionType: 'objective' },
    { id: 'electricity-obj', title: 'Electricity', icon: '⚡', questionsCount: 28, yearsAvailable: ['2018', '2019', '2020', '2021', '2022', '2023'], subjectSlug: 'elective-physics', questionType: 'objective' },
    { id: 'magnetism-obj', title: 'Magnetism', icon: '🧲', questionsCount: 22, yearsAvailable: ['2018', '2019', '2020', '2021', '2022', '2023'], subjectSlug: 'elective-physics', questionType: 'objective' },
    { id: 'optics-obj', title: 'Optics', icon: '◐', questionsCount: 20, yearsAvailable: ['2018', '2019', '2020', '2021', '2022', '2023'], subjectSlug: 'elective-physics', questionType: 'objective' },
    { id: 'thermodynamics-obj', title: 'Thermodynamics', icon: '🌡', questionsCount: 24, yearsAvailable: ['2018', '2019', '2020', '2021', '2022', '2023'], subjectSlug: 'elective-physics', questionType: 'objective' },
    // Essay Questions
    { id: 'mechanics', title: 'Mechanics', icon: '⚙', questionsCount: 33, yearsAvailable: ['2018', '2019', '2020', '2021', '2022', '2023'], subjectSlug: 'elective-physics', questionType: 'essay' },
    { id: 'waves', title: 'Waves', icon: '〰', questionsCount: 24, yearsAvailable: ['2018', '2019', '2020', '2021', '2022', '2023'], subjectSlug: 'elective-physics', questionType: 'essay' },
    { id: 'electricity', title: 'Electricity', icon: '⚡', questionsCount: 27, yearsAvailable: ['2018', '2019', '2020', '2021', '2022', '2023'], subjectSlug: 'elective-physics', questionType: 'essay' },
    { id: 'magnetism', title: 'Magnetism', icon: '🧲', questionsCount: 20, yearsAvailable: ['2018', '2019', '2020', '2021', '2022', '2023'], subjectSlug: 'elective-physics', questionType: 'essay' },
    { id: 'optics', title: 'Optics', icon: '◐', questionsCount: 18, yearsAvailable: ['2018', '2019', '2020', '2021', '2022', '2023'], subjectSlug: 'elective-physics', questionType: 'essay' },
    { id: 'thermodynamics', title: 'Thermodynamics', icon: '🌡', questionsCount: 21, yearsAvailable: ['2018', '2019', '2020', '2021', '2022', '2023'], subjectSlug: 'elective-physics', questionType: 'essay' },
    // Practical Questions
    { id: 'mechanics-prac', title: 'Mechanics Experiments', icon: '⚙', questionsCount: 18, yearsAvailable: ['2018', '2019', '2020', '2021', '2022', '2023'], subjectSlug: 'elective-physics', questionType: 'practical' },
    { id: 'electricity-prac', title: 'Electrical Circuits', icon: '⚡', questionsCount: 20, yearsAvailable: ['2018', '2019', '2020', '2021', '2022', '2023'], subjectSlug: 'elective-physics', questionType: 'practical' },
    { id: 'optics-prac', title: 'Light & Optics Lab', icon: '◐', questionsCount: 15, yearsAvailable: ['2018', '2019', '2020', '2021', '2022', '2023'], subjectSlug: 'elective-physics', questionType: 'practical' },
    { id: 'heat-prac', title: 'Heat Experiments', icon: '🌡', questionsCount: 12, yearsAvailable: ['2018', '2019', '2020', '2021', '2022', '2023'], subjectSlug: 'elective-physics', questionType: 'practical' },
  ],
  'elective-chemistry': [
    // Objective Questions
    { id: 'atomic-structure-obj', title: 'Atomic Structure', icon: '⚛', questionsCount: 24, yearsAvailable: ['2018', '2019', '2020', '2021', '2022', '2023'], subjectSlug: 'elective-chemistry', questionType: 'objective' },
    { id: 'chemical-bonding-obj', title: 'Chemical Bonding', icon: '⬡', questionsCount: 26, yearsAvailable: ['2018', '2019', '2020', '2021', '2022', '2023'], subjectSlug: 'elective-chemistry', questionType: 'objective' },
    { id: 'stoichiometry-obj', title: 'Stoichiometry', icon: '⚖', questionsCount: 25, yearsAvailable: ['2018', '2019', '2020', '2021', '2022', '2023'], subjectSlug: 'elective-chemistry', questionType: 'objective' },
    { id: 'organic-chemistry-obj', title: 'Organic Chemistry', icon: 'C', questionsCount: 30, yearsAvailable: ['2018', '2019', '2020', '2021', '2022', '2023'], subjectSlug: 'elective-chemistry', questionType: 'objective' },
    { id: 'acids-bases-obj', title: 'Acids and Bases', icon: 'pH', questionsCount: 22, yearsAvailable: ['2018', '2019', '2020', '2021', '2022', '2023'], subjectSlug: 'elective-chemistry', questionType: 'objective' },
    { id: 'redox-obj', title: 'Redox Reactions', icon: 'e⁻', questionsCount: 20, yearsAvailable: ['2018', '2019', '2020', '2021', '2022', '2023'], subjectSlug: 'elective-chemistry', questionType: 'objective' },
    // Essay Questions
    { id: 'atomic-structure', title: 'Atomic Structure', icon: '⚛', questionsCount: 21, yearsAvailable: ['2018', '2019', '2020', '2021', '2022', '2023'], subjectSlug: 'elective-chemistry', questionType: 'essay' },
    { id: 'chemical-bonding', title: 'Chemical Bonding', icon: '⬡', questionsCount: 26, yearsAvailable: ['2018', '2019', '2020', '2021', '2022', '2023'], subjectSlug: 'elective-chemistry', questionType: 'essay' },
    { id: 'stoichiometry', title: 'Stoichiometry', icon: '⚖', questionsCount: 23, yearsAvailable: ['2018', '2019', '2020', '2021', '2022', '2023'], subjectSlug: 'elective-chemistry', questionType: 'essay' },
    { id: 'organic-chemistry', title: 'Organic Chemistry', icon: 'C', questionsCount: 30, yearsAvailable: ['2018', '2019', '2020', '2021', '2022', '2023'], subjectSlug: 'elective-chemistry', questionType: 'essay' },
    { id: 'acids-bases', title: 'Acids and Bases', icon: 'pH', questionsCount: 20, yearsAvailable: ['2018', '2019', '2020', '2021', '2022', '2023'], subjectSlug: 'elective-chemistry', questionType: 'essay' },
    { id: 'redox', title: 'Redox Reactions', icon: 'e⁻', questionsCount: 18, yearsAvailable: ['2018', '2019', '2020', '2021', '2022', '2023'], subjectSlug: 'elective-chemistry', questionType: 'essay' },
    // Practical Questions
    { id: 'qualitative-analysis', title: 'Qualitative Analysis', icon: '🧪', questionsCount: 22, yearsAvailable: ['2018', '2019', '2020', '2021', '2022', '2023'], subjectSlug: 'elective-chemistry', questionType: 'practical' },
    { id: 'quantitative-analysis', title: 'Quantitative Analysis', icon: '⚖', questionsCount: 20, yearsAvailable: ['2018', '2019', '2020', '2021', '2022', '2023'], subjectSlug: 'elective-chemistry', questionType: 'practical' },
    { id: 'titration', title: 'Titration Experiments', icon: '🔬', questionsCount: 18, yearsAvailable: ['2018', '2019', '2020', '2021', '2022', '2023'], subjectSlug: 'elective-chemistry', questionType: 'practical' },
    { id: 'organic-prep', title: 'Organic Preparations', icon: 'C', questionsCount: 15, yearsAvailable: ['2018', '2019', '2020', '2021', '2022', '2023'], subjectSlug: 'elective-chemistry', questionType: 'practical' },
  ],
  'elective-biology': [
    // Objective Questions
    { id: 'cell-biology-obj', title: 'Cell Biology', icon: '⬡', questionsCount: 28, yearsAvailable: ['2018', '2019', '2020', '2021', '2022', '2023'], subjectSlug: 'elective-biology', questionType: 'objective' },
    { id: 'genetics-obj', title: 'Genetics', icon: '🧬', questionsCount: 32, yearsAvailable: ['2018', '2019', '2020', '2021', '2022', '2023'], subjectSlug: 'elective-biology', questionType: 'objective' },
    { id: 'ecology-obj', title: 'Ecology', icon: '🌍', questionsCount: 24, yearsAvailable: ['2018', '2019', '2020', '2021', '2022', '2023'], subjectSlug: 'elective-biology', questionType: 'objective' },
    { id: 'evolution-obj', title: 'Evolution', icon: '🦎', questionsCount: 18, yearsAvailable: ['2018', '2019', '2020', '2021', '2022', '2023'], subjectSlug: 'elective-biology', questionType: 'objective' },
    { id: 'human-physiology-obj', title: 'Human Physiology', icon: '❤', questionsCount: 35, yearsAvailable: ['2018', '2019', '2020', '2021', '2022', '2023'], subjectSlug: 'elective-biology', questionType: 'objective' },
    { id: 'plant-biology-obj', title: 'Plant Biology', icon: '🌱', questionsCount: 22, yearsAvailable: ['2018', '2019', '2020', '2021', '2022', '2023'], subjectSlug: 'elective-biology', questionType: 'objective' },
    // Essay Questions
    { id: 'cell-biology', title: 'Cell Biology', icon: '⬡', questionsCount: 27, yearsAvailable: ['2018', '2019', '2020', '2021', '2022', '2023'], subjectSlug: 'elective-biology', questionType: 'essay' },
    { id: 'genetics', title: 'Genetics', icon: '🧬', questionsCount: 30, yearsAvailable: ['2018', '2019', '2020', '2021', '2022', '2023'], subjectSlug: 'elective-biology', questionType: 'essay' },
    { id: 'ecology', title: 'Ecology', icon: '🌍', questionsCount: 24, yearsAvailable: ['2018', '2019', '2020', '2021', '2022', '2023'], subjectSlug: 'elective-biology', questionType: 'essay' },
    { id: 'evolution', title: 'Evolution', icon: '🦎', questionsCount: 17, yearsAvailable: ['2018', '2019', '2020', '2021', '2022', '2023'], subjectSlug: 'elective-biology', questionType: 'essay' },
    { id: 'human-physiology', title: 'Human Physiology', icon: '❤', questionsCount: 35, yearsAvailable: ['2018', '2019', '2020', '2021', '2022', '2023'], subjectSlug: 'elective-biology', questionType: 'essay' },
    { id: 'plant-biology', title: 'Plant Biology', icon: '🌱', questionsCount: 23, yearsAvailable: ['2018', '2019', '2020', '2021', '2022', '2023'], subjectSlug: 'elective-biology', questionType: 'essay' },
    // Practical Questions
    { id: 'microscopy', title: 'Microscopy & Specimen Drawing', icon: '🔬', questionsCount: 20, yearsAvailable: ['2018', '2019', '2020', '2021', '2022', '2023'], subjectSlug: 'elective-biology', questionType: 'practical' },
    { id: 'dissection', title: 'Dissection Experiments', icon: '🔪', questionsCount: 18, yearsAvailable: ['2018', '2019', '2020', '2021', '2022', '2023'], subjectSlug: 'elective-biology', questionType: 'practical' },
    { id: 'food-tests', title: 'Food Tests', icon: '🧪', questionsCount: 15, yearsAvailable: ['2018', '2019', '2020', '2021', '2022', '2023'], subjectSlug: 'elective-biology', questionType: 'practical' },
    { id: 'ecological-study', title: 'Ecological Field Study', icon: '🌿', questionsCount: 12, yearsAvailable: ['2018', '2019', '2020', '2021', '2022', '2023'], subjectSlug: 'elective-biology', questionType: 'practical' },
  ],
};

// Questions data store
let questionsData: Record<string, Question[]> = {
  'calculus': [
    {
      id: 'calc-q1',
      topicId: 'calculus',
      year: '2023',
      questionNumber: 'Q15a',
      questionText: 'Differentiate y = 3x⁴ - 2x³ + 5x² - 7x + 4 with respect to x.',
      solution: {
        steps: [
          'Apply the power rule: d/dx(xⁿ) = nxⁿ⁻¹ to each term',
          'For 3x⁴: d/dx(3x⁴) = 3 × 4x³ = 12x³',
          'For -2x³: d/dx(-2x³) = -2 × 3x² = -6x²',
          'For 5x²: d/dx(5x²) = 5 × 2x = 10x',
          'For -7x: d/dx(-7x) = -7',
          'For 4: d/dx(4) = 0 (constant)',
          'Combine all terms'
        ],
        finalAnswer: 'dy/dx = 12x³ - 6x² + 10x - 7',
        explanation: 'This question tests the basic differentiation using the power rule. Remember that when differentiating xⁿ, you multiply by the power and reduce the power by 1. Constants differentiate to zero.'
      },
      videoUrl: 'https://www.youtube.com/watch?v=example1',
      videoDuration: '8:45',
      difficulty: 'Easy',
      marks: 4,
    },
    {
      id: 'calc-q2',
      topicId: 'calculus',
      year: '2023',
      questionNumber: 'Q15b',
      questionText: 'Find the gradient of the curve y = x³ - 3x² + 2x at the point where x = 2.',
      solution: {
        steps: [
          'First, find dy/dx by differentiating y = x³ - 3x² + 2x',
          'dy/dx = 3x² - 6x + 2',
          'Substitute x = 2 into dy/dx',
          'dy/dx = 3(2)² - 6(2) + 2',
          'dy/dx = 3(4) - 12 + 2',
          'dy/dx = 12 - 12 + 2',
          'dy/dx = 2'
        ],
        finalAnswer: 'Gradient = 2',
        explanation: 'The gradient of a curve at any point is given by the value of dy/dx at that point. We first differentiate the function, then substitute the x-value to find the gradient.'
      },
      videoUrl: 'https://www.youtube.com/watch?v=example2',
      videoDuration: '6:30',
      difficulty: 'Medium',
      marks: 5,
    },
    {
      id: 'calc-q3',
      topicId: 'calculus',
      year: '2022',
      questionNumber: 'Q14a',
      questionText: 'If y = (2x + 3)⁵, find dy/dx using the chain rule.',
      solution: {
        steps: [
          'Let u = 2x + 3, so y = u⁵',
          'Find du/dx: du/dx = 2',
          'Find dy/du: dy/du = 5u⁴',
          'Apply chain rule: dy/dx = dy/du × du/dx',
          'dy/dx = 5u⁴ × 2 = 10u⁴',
          'Substitute back u = 2x + 3',
          'dy/dx = 10(2x + 3)⁴'
        ],
        finalAnswer: 'dy/dx = 10(2x + 3)⁴',
        explanation: 'The chain rule is used when we have a function of a function (composite function). We differentiate the outer function, keep the inner function, then multiply by the derivative of the inner function.'
      },
      videoUrl: 'https://www.youtube.com/watch?v=example3',
      videoDuration: '10:15',
      difficulty: 'Medium',
      marks: 5,
    },
    {
      id: 'calc-q4',
      topicId: 'calculus',
      year: '2022',
      questionNumber: 'Q14b',
      questionText: 'Find the maximum and minimum values of f(x) = x³ - 6x² + 9x + 1 and determine the nature of each turning point.',
      solution: {
        steps: [
          "Find f'(x) = 3x² - 12x + 9",
          "Set f'(x) = 0: 3x² - 12x + 9 = 0",
          'Divide by 3: x² - 4x + 3 = 0',
          'Factorize: (x - 1)(x - 3) = 0',
          'x = 1 or x = 3',
          "Find f''(x) = 6x - 12",
          "At x = 1: f''(1) = 6(1) - 12 = -6 < 0 (Maximum)",
          "At x = 3: f''(3) = 6(3) - 12 = 6 > 0 (Minimum)",
          'f(1) = 1 - 6 + 9 + 1 = 5 (Maximum value)',
          'f(3) = 27 - 54 + 27 + 1 = 1 (Minimum value)'
        ],
        finalAnswer: 'Maximum value = 5 at x = 1; Minimum value = 1 at x = 3',
        explanation: "To find turning points, we set the first derivative equal to zero. We then use the second derivative test to determine whether each point is a maximum (f''(x) < 0) or minimum (f''(x) > 0)."
      },
      videoUrl: 'https://www.youtube.com/watch?v=example4',
      videoDuration: '15:20',
      difficulty: 'Hard',
      marks: 8,
    },
    {
      id: 'calc-q5',
      topicId: 'calculus',
      year: '2021',
      questionNumber: 'Q13',
      questionText: 'A particle moves in a straight line such that its displacement s metres from a fixed point O at time t seconds is given by s = t³ - 9t² + 24t. Find: (i) the velocity when t = 2, (ii) the acceleration when t = 3.',
      solution: {
        steps: [
          'Velocity v = ds/dt = 3t² - 18t + 24',
          '(i) When t = 2:',
          'v = 3(2)² - 18(2) + 24',
          'v = 12 - 36 + 24 = 0 m/s',
          'Acceleration a = dv/dt = 6t - 18',
          '(ii) When t = 3:',
          'a = 6(3) - 18 = 18 - 18 = 0 m/s²'
        ],
        finalAnswer: '(i) Velocity = 0 m/s; (ii) Acceleration = 0 m/s²',
        explanation: 'In kinematics, velocity is the rate of change of displacement (first derivative), and acceleration is the rate of change of velocity (second derivative of displacement). This question tests the application of calculus to motion.'
      },
      videoUrl: 'https://www.youtube.com/watch?v=example5',
      videoDuration: '12:00',
      difficulty: 'Hard',
      marks: 7,
    },
  ],
  'sets': [
    {
      id: 'sets-q1',
      topicId: 'sets',
      year: '2023',
      questionNumber: 'Q1a',
      questionText: 'Given that U = {1, 2, 3, 4, 5, 6, 7, 8, 9, 10}, A = {2, 4, 6, 8, 10} and B = {1, 2, 3, 4, 5}, find A ∩ B.',
      solution: {
        steps: [
          'A ∩ B represents the intersection of sets A and B',
          'The intersection contains elements that are in BOTH A and B',
          'A = {2, 4, 6, 8, 10}',
          'B = {1, 2, 3, 4, 5}',
          'Elements in both: 2 and 4'
        ],
        finalAnswer: 'A ∩ B = {2, 4}',
        explanation: 'The intersection of two sets contains only the elements that appear in both sets.'
      },
      videoUrl: 'https://www.youtube.com/watch?v=sets1',
      videoDuration: '5:30',
      difficulty: 'Easy',
      marks: 3,
    },
  ],
  'trigonometry': [
    {
      id: 'trig-q1',
      topicId: 'trigonometry',
      year: '2023',
      questionNumber: 'Q8a',
      questionText: 'Solve the equation 2sin²θ - sinθ - 1 = 0 for 0° ≤ θ ≤ 360°.',
      solution: {
        steps: [
          'Let sinθ = x, so 2x² - x - 1 = 0',
          'Factor: (2x + 1)(x - 1) = 0',
          'x = -1/2 or x = 1',
          'sinθ = -1/2: θ = 210°, 330°',
          'sinθ = 1: θ = 90°'
        ],
        finalAnswer: 'θ = 90°, 210°, 330°',
        explanation: 'This is a quadratic equation in sinθ. We solve by substitution and then find all angles in the given range.'
      },
      videoUrl: 'https://www.youtube.com/watch?v=trig1',
      videoDuration: '9:15',
      difficulty: 'Medium',
      marks: 6,
    },
  ],
  // Core Mathematics Questions
  'number-bases': [
    {
      id: 'nb-q1',
      topicId: 'number-bases',
      year: '2023',
      questionNumber: 'Q1',
      questionText: 'Convert 1011₂ to base 10.',
      solution: {
        steps: [
          '1011₂ means: (1×2³) + (0×2²) + (1×2¹) + (1×2⁰)',
          '= (1×8) + (0×4) + (1×2) + (1×1)',
          '= 8 + 0 + 2 + 1',
          '= 11'
        ],
        finalAnswer: '1011₂ = 11₁₀',
        explanation: 'To convert from binary to decimal, multiply each digit by its place value (powers of 2) and sum them up.'
      },
      videoUrl: 'https://www.youtube.com/watch?v=numberbases1',
      videoDuration: '4:30',
      difficulty: 'Easy',
      marks: 3,
    },
    {
      id: 'nb-q2',
      topicId: 'number-bases',
      year: '2023',
      questionNumber: 'Q2',
      questionText: 'Convert 45₁₀ to binary (base 2).',
      solution: {
        steps: [
          'Divide 45 by 2 repeatedly and record remainders:',
          '45 ÷ 2 = 22 remainder 1',
          '22 ÷ 2 = 11 remainder 0',
          '11 ÷ 2 = 5 remainder 1',
          '5 ÷ 2 = 2 remainder 1',
          '2 ÷ 2 = 1 remainder 0',
          '1 ÷ 2 = 0 remainder 1',
          'Read remainders from bottom to top: 101101'
        ],
        finalAnswer: '45₁₀ = 101101₂',
        explanation: 'To convert from decimal to binary, repeatedly divide by 2 and read the remainders in reverse order.'
      },
      videoUrl: 'https://www.youtube.com/watch?v=numberbases2',
      videoDuration: '5:15',
      difficulty: 'Easy',
      marks: 3,
    },
    {
      id: 'nb-q3',
      topicId: 'number-bases',
      year: '2022',
      questionNumber: 'Q3',
      questionText: 'Evaluate 110₂ + 101₂ and give your answer in base 2.',
      solution: {
        steps: [
          'Add the binary numbers column by column from right:',
          'Column 1: 0 + 1 = 1',
          'Column 2: 1 + 0 = 1',
          'Column 3: 1 + 1 = 10 (write 0, carry 1)',
          'Column 4: 1 (carried) = 1',
          'Result: 1011₂'
        ],
        finalAnswer: '110₂ + 101₂ = 1011₂',
        explanation: 'Binary addition follows the same rules as decimal, but 1+1=10 in binary (like 9+1=10 in decimal).'
      },
      videoUrl: 'https://www.youtube.com/watch?v=numberbases3',
      videoDuration: '6:00',
      difficulty: 'Medium',
      marks: 4,
    },
  ],
  'sets-cm': [
    {
      id: 'sets-cm-q1',
      topicId: 'sets-cm',
      year: '2023',
      questionNumber: 'Q1',
      questionText: 'In a class of 40 students, 25 study Mathematics, 20 study English, and 10 study both subjects. How many students study at least one of the two subjects?',
      solution: {
        steps: [
          'Use the formula: n(A ∪ B) = n(A) + n(B) - n(A ∩ B)',
          'n(Mathematics) = 25',
          'n(English) = 20',
          'n(Both) = 10',
          'n(At least one) = 25 + 20 - 10 = 35'
        ],
        finalAnswer: '35 students study at least one subject',
        explanation: 'The union formula avoids double-counting students who study both subjects.'
      },
      videoUrl: 'https://www.youtube.com/watch?v=setscm1',
      videoDuration: '5:00',
      difficulty: 'Easy',
      marks: 4,
    },
    {
      id: 'sets-cm-q2',
      topicId: 'sets-cm',
      year: '2022',
      questionNumber: 'Q2',
      questionText: 'Given U = {1, 2, 3, 4, 5, 6, 7, 8, 9, 10}, A = {1, 3, 5, 7, 9} and B = {2, 3, 5, 7}, find (A ∪ B)\'.',
      solution: {
        steps: [
          'First find A ∪ B (union - all elements in A or B or both)',
          'A ∪ B = {1, 2, 3, 5, 7, 9}',
          '(A ∪ B)\' is the complement - elements in U but NOT in A ∪ B',
          'U = {1, 2, 3, 4, 5, 6, 7, 8, 9, 10}',
          'Elements not in {1, 2, 3, 5, 7, 9} are: 4, 6, 8, 10'
        ],
        finalAnswer: '(A ∪ B)\' = {4, 6, 8, 10}',
        explanation: 'The complement of a set contains all elements in the universal set that are not in the given set.'
      },
      videoUrl: 'https://www.youtube.com/watch?v=setscm2',
      videoDuration: '6:30',
      difficulty: 'Medium',
      marks: 5,
    },
  ],
  'fractions': [
    {
      id: 'frac-q1',
      topicId: 'fractions',
      year: '2023',
      questionNumber: 'Q1',
      questionText: 'Simplify: ²⁄₃ + ¹⁄₄ - ¹⁄₆',
      solution: {
        steps: [
          'Find LCM of denominators 3, 4, 6 = 12',
          '²⁄₃ = ⁸⁄₁₂',
          '¹⁄₄ = ³⁄₁₂',
          '¹⁄₆ = ²⁄₁₂',
          '⁸⁄₁₂ + ³⁄₁₂ - ²⁄₁₂ = ⁹⁄₁₂ = ³⁄₄'
        ],
        finalAnswer: '³⁄₄',
        explanation: 'When adding or subtracting fractions, first convert to equivalent fractions with the same denominator (LCM).'
      },
      videoUrl: 'https://www.youtube.com/watch?v=fractions1',
      videoDuration: '4:00',
      difficulty: 'Easy',
      marks: 3,
    },
    {
      id: 'frac-q2',
      topicId: 'fractions',
      year: '2022',
      questionNumber: 'Q2',
      questionText: 'Express 0.375 as a fraction in its lowest terms.',
      solution: {
        steps: [
          '0.375 = 375/1000',
          'Find GCD of 375 and 1000 = 125',
          '375 ÷ 125 = 3',
          '1000 ÷ 125 = 8',
          '375/1000 = 3/8'
        ],
        finalAnswer: '0.375 = ³⁄₈',
        explanation: 'To convert a decimal to a fraction, write it over a power of 10, then simplify by dividing by the GCD.'
      },
      videoUrl: 'https://www.youtube.com/watch?v=fractions2',
      videoDuration: '3:45',
      difficulty: 'Easy',
      marks: 3,
    },
  ],
  'percentages': [
    {
      id: 'perc-q1',
      topicId: 'percentages',
      year: '2023',
      questionNumber: 'Q1',
      questionText: 'A trader bought an item for GH₵200 and sold it for GH₵250. Calculate the percentage profit.',
      solution: {
        steps: [
          'Profit = Selling Price - Cost Price',
          'Profit = 250 - 200 = GH₵50',
          'Percentage Profit = (Profit/Cost Price) × 100%',
          '= (50/200) × 100%',
          '= 0.25 × 100%',
          '= 25%'
        ],
        finalAnswer: 'Percentage profit = 25%',
        explanation: 'Percentage profit is calculated as the profit divided by the cost price, multiplied by 100.'
      },
      videoUrl: 'https://www.youtube.com/watch?v=percentages1',
      videoDuration: '4:30',
      difficulty: 'Easy',
      marks: 4,
    },
    {
      id: 'perc-q2',
      topicId: 'percentages',
      year: '2022',
      questionNumber: 'Q2',
      questionText: 'The price of a laptop was reduced by 15%. If the new price is GH₵2,550, what was the original price?',
      solution: {
        steps: [
          'If reduced by 15%, new price = 85% of original',
          'Let original price = x',
          '0.85x = 2550',
          'x = 2550 ÷ 0.85',
          'x = 3000'
        ],
        finalAnswer: 'Original price = GH₵3,000',
        explanation: 'When finding the original price after a percentage decrease, divide the new price by (100% - decrease%).'
      },
      videoUrl: 'https://www.youtube.com/watch?v=percentages2',
      videoDuration: '5:15',
      difficulty: 'Medium',
      marks: 5,
    },
  ],
  'linear-equations': [
    {
      id: 'le-q1',
      topicId: 'linear-equations',
      year: '2023',
      questionNumber: 'Q1',
      questionText: 'Solve for x: 3x + 7 = 22',
      solution: {
        steps: [
          '3x + 7 = 22',
          'Subtract 7 from both sides:',
          '3x = 22 - 7',
          '3x = 15',
          'Divide both sides by 3:',
          'x = 15 ÷ 3',
          'x = 5'
        ],
        finalAnswer: 'x = 5',
        explanation: 'To solve a linear equation, isolate the variable by performing inverse operations on both sides.'
      },
      videoUrl: 'https://www.youtube.com/watch?v=linear1',
      videoDuration: '3:30',
      difficulty: 'Easy',
      marks: 3,
    },
    {
      id: 'le-q2',
      topicId: 'linear-equations',
      year: '2022',
      questionNumber: 'Q2',
      questionText: 'Solve the simultaneous equations: 2x + y = 7 and x - y = 2',
      solution: {
        steps: [
          'Add the equations to eliminate y:',
          '(2x + y) + (x - y) = 7 + 2',
          '3x = 9',
          'x = 3',
          'Substitute x = 3 into x - y = 2:',
          '3 - y = 2',
          'y = 1'
        ],
        finalAnswer: 'x = 3, y = 1',
        explanation: 'Simultaneous equations can be solved by elimination (adding/subtracting) or substitution methods.'
      },
      videoUrl: 'https://www.youtube.com/watch?v=linear2',
      videoDuration: '6:00',
      difficulty: 'Medium',
      marks: 5,
    },
  ],
};

// ============ Topic Functions ============

export const getTopicsForSubject = (subjectSlug: string): Topic[] => {
  return topicsData[subjectSlug] || [];
};

export const getAllTopics = (): Topic[] => {
  const allTopics: Topic[] = [];
  Object.values(topicsData).forEach(topics => {
    allTopics.push(...topics);
  });
  return allTopics;
};

export const getTopicById = (topicId: string): Topic | undefined => {
  for (const topics of Object.values(topicsData)) {
    const found = topics.find(t => t.id === topicId);
    if (found) return found;
  }
  return undefined;
};

export const addTopic = (topic: Topic): void => {
  if (!topicsData[topic.subjectSlug]) {
    topicsData[topic.subjectSlug] = [];
  }
  topicsData[topic.subjectSlug].push(topic);
  notifyDataChange();
};

export const updateTopic = (topicId: string, updatedTopic: Partial<Topic>): void => {
  for (const subjectSlug in topicsData) {
    const index = topicsData[subjectSlug].findIndex(t => t.id === topicId);
    if (index !== -1) {
      // If subject changed, move to new subject
      if (updatedTopic.subjectSlug && updatedTopic.subjectSlug !== subjectSlug) {
        const topic = { ...topicsData[subjectSlug][index], ...updatedTopic };
        topicsData[subjectSlug].splice(index, 1);
        if (!topicsData[updatedTopic.subjectSlug]) {
          topicsData[updatedTopic.subjectSlug] = [];
        }
        topicsData[updatedTopic.subjectSlug].push(topic as Topic);
      } else {
        topicsData[subjectSlug][index] = { ...topicsData[subjectSlug][index], ...updatedTopic };
      }
      notifyDataChange();
      return;
    }
  }
};

export const deleteTopic = (topicId: string): void => {
  for (const subjectSlug in topicsData) {
    const index = topicsData[subjectSlug].findIndex(t => t.id === topicId);
    if (index !== -1) {
      topicsData[subjectSlug].splice(index, 1);
      // Also delete all questions for this topic
      delete questionsData[topicId];
      notifyDataChange();
      return;
    }
  }
};

// ============ Question Functions ============

export const getQuestionsForTopic = (topicId: string): Question[] => {
  return questionsData[topicId] || [];
};

export const getAllQuestions = (): Question[] => {
  const allQuestions: Question[] = [];
  Object.values(questionsData).forEach(questions => {
    allQuestions.push(...questions);
  });
  return allQuestions;
};

export const getQuestionById = (questionId: string): Question | undefined => {
  for (const questions of Object.values(questionsData)) {
    const found = questions.find(q => q.id === questionId);
    if (found) return found;
  }
  return undefined;
};

export const addQuestion = (question: Question): void => {
  if (!questionsData[question.topicId]) {
    questionsData[question.topicId] = [];
  }
  questionsData[question.topicId].push(question);
  
  // Update topic question count
  const topic = getTopicById(question.topicId);
  if (topic) {
    updateTopic(question.topicId, { questionsCount: topic.questionsCount + 1 });
  }
  notifyDataChange();
};

export const updateQuestion = (questionId: string, updatedQuestion: Partial<Question>): void => {
  for (const topicId in questionsData) {
    const index = questionsData[topicId].findIndex(q => q.id === questionId);
    if (index !== -1) {
      // If topic changed, move to new topic
      if (updatedQuestion.topicId && updatedQuestion.topicId !== topicId) {
        const oldTopic = getTopicById(topicId);
        const newTopic = getTopicById(updatedQuestion.topicId);
        
        const question = { ...questionsData[topicId][index], ...updatedQuestion };
        questionsData[topicId].splice(index, 1);
        
        if (!questionsData[updatedQuestion.topicId]) {
          questionsData[updatedQuestion.topicId] = [];
        }
        questionsData[updatedQuestion.topicId].push(question as Question);
        
        // Update question counts
        if (oldTopic) {
          updateTopic(topicId, { questionsCount: Math.max(0, oldTopic.questionsCount - 1) });
        }
        if (newTopic) {
          updateTopic(updatedQuestion.topicId, { questionsCount: newTopic.questionsCount + 1 });
        }
      } else {
        questionsData[topicId][index] = { ...questionsData[topicId][index], ...updatedQuestion };
      }
      notifyDataChange();
      return;
    }
  }
};

export const deleteQuestion = (questionId: string): void => {
  for (const topicId in questionsData) {
    const index = questionsData[topicId].findIndex(q => q.id === questionId);
    if (index !== -1) {
      questionsData[topicId].splice(index, 1);
      
      // Update topic question count
      const topic = getTopicById(topicId);
      if (topic) {
        updateTopic(topicId, { questionsCount: Math.max(0, topic.questionsCount - 1) });
      }
      notifyDataChange();
      return;
    }
  }
};

// ============ Utility Functions ============

export const getTopicName = (topicId: string): string => {
  const topic = getTopicById(topicId);
  return topic?.title || 'Unknown Topic';
};

export const searchQuestions = (query: string): Question[] => {
  const allQuestions = getAllQuestions();
  const lowerQuery = query.toLowerCase();
  return allQuestions.filter(q => 
    q.questionText.toLowerCase().includes(lowerQuery) ||
    q.questionNumber.toLowerCase().includes(lowerQuery) ||
    q.solution.finalAnswer.toLowerCase().includes(lowerQuery)
  );
};

export const getQuestionsByYear = (year: string): Question[] => {
  const allQuestions = getAllQuestions();
  return allQuestions.filter(q => q.year === year);
};

export const getQuestionsByDifficulty = (difficulty: 'Easy' | 'Medium' | 'Hard'): Question[] => {
  const allQuestions = getAllQuestions();
  return allQuestions.filter(q => q.difficulty === difficulty);
};

// Export the data for direct access if needed
export const getTopicsData = () => topicsData;
export const getQuestionsData = () => questionsData;

// ============ Data Change Listeners ============
// This allows UI components to react to data changes

type DataChangeListener = () => void;
let dataChangeListeners: DataChangeListener[] = [];

export const addDataChangeListener = (listener: DataChangeListener): (() => void) => {
  dataChangeListeners.push(listener);
  // Return unsubscribe function
  return () => {
    dataChangeListeners = dataChangeListeners.filter(l => l !== listener);
  };
};

export const notifyDataChange = (): void => {
  dataChangeListeners.forEach(listener => listener());
};

// ============ Database Persistence Functions ============
// These functions sync data with Supabase for permanent storage

import { pastQuestionsService, PastQuestionTopic, PastQuestion as DbQuestion } from './supabase';

// Flag to track if we've loaded from DB
let hasLoadedFromDb = false;

// Convert DB topic to local Topic format
const dbTopicToLocal = (dbTopic: PastQuestionTopic): Topic => ({
  id: dbTopic.id,
  title: dbTopic.title,
  icon: dbTopic.icon,
  questionsCount: dbTopic.questions_count,
  yearsAvailable: dbTopic.years_available,
  subjectSlug: dbTopic.subject_slug,
  questionType: dbTopic.question_type,
});

// Convert local Topic to DB format
const localTopicToDb = (topic: Topic): Omit<PastQuestionTopic, 'created_at' | 'updated_at'> => ({
  id: topic.id,
  title: topic.title,
  icon: topic.icon,
  questions_count: topic.questionsCount,
  years_available: topic.yearsAvailable,
  subject_slug: topic.subjectSlug,
  question_type: topic.questionType,
});

// Convert DB question to local Question format
const dbQuestionToLocal = (dbQ: DbQuestion): Question => ({
  id: dbQ.id,
  topicId: dbQ.topic_id,
  year: dbQ.year,
  questionNumber: dbQ.question_number,
  questionText: dbQ.question_text,
  options: dbQ.options,
  solution: {
    steps: dbQ.solution_steps,
    finalAnswer: dbQ.final_answer,
    explanation: dbQ.explanation,
  },
  videoUrl: dbQ.video_url || '',
  videoDuration: dbQ.video_duration || '',
  difficulty: dbQ.difficulty,
  marks: dbQ.marks,
});

// Convert local Question to DB format
const localQuestionToDb = (q: Question): Omit<DbQuestion, 'created_at' | 'updated_at'> => ({
  id: q.id,
  topic_id: q.topicId,
  year: q.year,
  question_number: q.questionNumber,
  question_text: q.questionText,
  options: q.options,
  solution_steps: q.solution.steps,
  final_answer: q.solution.finalAnswer,
  explanation: q.solution.explanation,
  video_url: q.videoUrl,
  video_duration: q.videoDuration,
  difficulty: q.difficulty,
  marks: q.marks,
});

// Load all data from database into memory
export const loadFromDatabase = async (): Promise<{ success: boolean; topicsCount: number; questionsCount: number; error?: string }> => {
  try {
    console.log('Loading past questions data from database...');
    
    // Load topics
    const dbTopics = await pastQuestionsService.getAllTopics();
    console.log('DB Topics response:', dbTopics);
    
    if (dbTopics.length > 0) {
      // Clear existing and populate from DB
      topicsData = {};
      for (const dbTopic of dbTopics) {
        const topic = dbTopicToLocal(dbTopic);
        if (!topicsData[topic.subjectSlug]) {
          topicsData[topic.subjectSlug] = [];
        }
        topicsData[topic.subjectSlug].push(topic);
      }
    }

    // Load questions
    const dbQuestions = await pastQuestionsService.getAllQuestions();
    console.log('DB Questions response:', dbQuestions);
    
    if (dbQuestions.length > 0) {
      questionsData = {};
      for (const dbQ of dbQuestions) {
        const question = dbQuestionToLocal(dbQ);
        if (!questionsData[question.topicId]) {
          questionsData[question.topicId] = [];
        }
        questionsData[question.topicId].push(question);
      }
    }

    hasLoadedFromDb = true;
    console.log(`Loaded ${dbTopics.length} topics and ${dbQuestions.length} questions from database`);
    notifyDataChange();
    return { success: true, topicsCount: dbTopics.length, questionsCount: dbQuestions.length };
  } catch (error) {
    console.error('Error loading from database, using in-memory defaults:', error);
    // Keep using in-memory data as fallback
    return { success: false, topicsCount: 0, questionsCount: 0, error: String(error) };
  }
};

// Check if database has been loaded
export const isDatabaseLoaded = (): boolean => hasLoadedFromDb;

// ============ Database-Persisted CRUD Operations ============

export const addTopicToDb = async (topic: Topic): Promise<void> => {
  try {
    await pastQuestionsService.createTopic(localTopicToDb(topic));
    // Also update in-memory
    addTopic(topic);
    console.log('Topic saved to database:', topic.id);
  } catch (error) {
    console.error('Failed to save topic to database:', error);
    // Still update in-memory for immediate feedback
    addTopic(topic);
    throw error;
  }
};

export const updateTopicInDb = async (topicId: string, updates: Partial<Topic>): Promise<void> => {
  try {
    const dbUpdates: Partial<PastQuestionTopic> = {};
    if (updates.title !== undefined) dbUpdates.title = updates.title;
    if (updates.icon !== undefined) dbUpdates.icon = updates.icon;
    if (updates.questionsCount !== undefined) dbUpdates.questions_count = updates.questionsCount;
    if (updates.yearsAvailable !== undefined) dbUpdates.years_available = updates.yearsAvailable;
    if (updates.subjectSlug !== undefined) dbUpdates.subject_slug = updates.subjectSlug;
    
    await pastQuestionsService.updateTopic(topicId, dbUpdates);
    // Also update in-memory
    updateTopic(topicId, updates);
    console.log('Topic updated in database:', topicId);
  } catch (error) {
    console.error('Failed to update topic in database:', error);
    updateTopic(topicId, updates);
    throw error;
  }
};

export const deleteTopicFromDb = async (topicId: string): Promise<void> => {
  try {
    await pastQuestionsService.deleteTopic(topicId);
    // Also delete from in-memory
    deleteTopic(topicId);
    console.log('Topic deleted from database:', topicId);
  } catch (error) {
    console.error('Failed to delete topic from database:', error);
    deleteTopic(topicId);
    throw error;
  }
};

export const addQuestionToDb = async (question: Question, subjectSlug?: string): Promise<void> => {
  try {
    // First, check if the topic exists in the database
    // If not, create it from the in-memory data
    const existingTopic = await pastQuestionsService.getTopicById(question.topicId);
    
    if (!existingTopic) {
      console.log('Topic not found in database, creating it first:', question.topicId);
      
      // Find the topic in our in-memory store
      const inMemoryTopic = getTopicById(question.topicId);
      
      if (inMemoryTopic) {
        // Create the topic in the database
        await pastQuestionsService.createTopic(localTopicToDb(inMemoryTopic));
        console.log('Topic created in database:', inMemoryTopic.id, 'subjectSlug:', inMemoryTopic.subjectSlug);
      } else {
        // Create a basic topic if not found in memory
        // Try to infer subject slug from the topic ID or use the passed subjectSlug
        const inferredSubjectSlug = subjectSlug || inferSubjectSlugFromTopicId(question.topicId) || 'elective-mathematics';
        
        const basicTopic: Topic = {
          id: question.topicId,
          title: question.topicId.replace(/-/g, ' ').replace(/\b\w/g, c => c.toUpperCase()),
          icon: '📝',
          questionsCount: 1,
          yearsAvailable: [question.year],
          subjectSlug: inferredSubjectSlug,
        };
        await pastQuestionsService.createTopic(localTopicToDb(basicTopic));
        addTopic(basicTopic);
        console.log('Basic topic created in database:', basicTopic.id, 'subjectSlug:', inferredSubjectSlug);
      }
    }
    
    // Now create the question
    await pastQuestionsService.createQuestion(localQuestionToDb(question));
    // Also update in-memory
    addQuestion(question);
    console.log('Question saved to database:', question.id);
  } catch (error) {
    console.error('Failed to save question to database:', error);
    // Still update in-memory for immediate feedback
    addQuestion(question);
    throw error;
  }
};

// Helper function to infer subject slug from topic ID
const inferSubjectSlugFromTopicId = (topicId: string): string | null => {
  // Check if the topic belongs to any known subject by looking at default topics
  const allDefaultTopics = getAllTopics();
  const matchingTopic = allDefaultTopics.find(t => t.id === topicId);
  return matchingTopic?.subjectSlug || null;
};

export const updateQuestionInDb = async (questionId: string, updates: Question): Promise<void> => {
  try {
    const dbUpdates = localQuestionToDb(updates);
    await pastQuestionsService.updateQuestion(questionId, dbUpdates);
    // Also update in-memory
    updateQuestion(questionId, updates);
    console.log('Question updated in database:', questionId);
  } catch (error) {
    console.error('Failed to update question in database:', error);
    updateQuestion(questionId, updates);
    throw error;
  }
};

export const deleteQuestionFromDb = async (questionId: string): Promise<void> => {
  try {
    await pastQuestionsService.deleteQuestion(questionId);
    // Also delete from in-memory
    deleteQuestion(questionId);
    console.log('Question deleted from database:', questionId);
  } catch (error) {
    console.error('Failed to delete question from database:', error);
    deleteQuestion(questionId);
    throw error;
  }
};
