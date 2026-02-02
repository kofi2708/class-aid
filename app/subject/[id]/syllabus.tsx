import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  SafeAreaView,
  TouchableOpacity,
  ActivityIndicator,
  Animated,
  Dimensions,
  Modal,
  Alert,
  Linking,
  StatusBar,
  RefreshControl,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { useLocalSearchParams, router } from 'expo-router';
import {
  ArrowLeft,
  BookMarked,
  ChevronDown,
  ChevronRight,
  Clock,
  Target,
  CheckCircle2,
  Circle,
  BookOpen,
  GraduationCap,
  Info,
  Calendar,
  Layers,
  Upload,
  FileText,
  File,
  X,
  Trash2,
  ExternalLink,
  Plus,
  FolderOpen,
  Award,
  TrendingUp,
  Settings,
} from 'lucide-react-native';
import { LinearGradient } from 'expo-linear-gradient';
import * as DocumentPicker from 'expo-document-picker';
import * as FileSystem from 'expo-file-system';
import { syllabusService, SyllabusYear, SyllabusTerm, SyllabusTopic } from '@/lib/supabase';

const { width } = Dimensions.get('window');

// Theme colors
const THEME = {
  slate: '#1E293B',
  slateMid: '#334155',
  slateLight: '#475569',
  primary: '#059669',
  primaryLight: '#34D399',
  white: '#FFFFFF',
  surface: '#F8FAFC',
  textPrimary: '#0F172A',
  textSecondary: '#64748B',
};

// Subject color mapping
const subjectColors: Record<string, { color: string; backgroundColor: string }> = {
  'elective-mathematics': { color: '#22592d', backgroundColor: '#E8F5E9' },
  'integrated-science': { color: '#38A169', backgroundColor: '#E8F5E9' },
  'core-mathematics': { color: '#D4A012', backgroundColor: '#FEF3C7' },
  'elective-biology': { color: '#32D74B', backgroundColor: '#E8F5E9' },
  'elective-chemistry': { color: '#AF52DE', backgroundColor: '#F3E5F5' },
  'elective-physics': { color: '#C53030', backgroundColor: '#FEE2E2' },
};

// Subject names
const subjectNames: Record<string, string> = {
  'elective-mathematics': 'Elective Mathematics',
  'integrated-science': 'Integrated Science',
  'core-mathematics': 'Core Mathematics',
  'elective-biology': 'Elective Biology',
  'elective-chemistry': 'Elective Chemistry',
  'elective-physics': 'Elective Physics',
};

// Syllabus data structure
interface Topic {
  id: string;
  title: string;
  description: string;
  duration: string;
  objectives: string[];
  completed?: boolean;
}

interface Term {
  id: string;
  name: string;
  description: string;
  topics: Topic[];
}

interface Year {
  id: string;
  name: string;
  terms: Term[];
}

// Document interface for uploaded files
interface UploadedDocument {
  id: string;
  name: string;
  uri: string;
  size: number;
  mimeType: string;
  uploadedAt: Date;
}

// Sample syllabus data - this would typically come from a database
const getSyllabusData = (subjectSlug: string): Year[] => {
  const syllabusTemplates: Record<string, Year[]> = {
    'elective-mathematics': [
      {
        id: 'year1',
        name: 'Year 1 (SHS 1)',
        terms: [
          {
            id: 'term1',
            name: 'First Term',
            description: 'Foundation concepts and algebraic structures',
            topics: [
              {
                id: 't1',
                title: 'Sets and Operations',
                description: 'Introduction to set theory, Venn diagrams, and set operations',
                duration: '3 weeks',
                objectives: [
                  'Define and identify different types of sets',
                  'Perform operations on sets (union, intersection, complement)',
                  'Use Venn diagrams to solve problems',
                  'Apply set theory to real-world scenarios',
                ],
              },
              {
                id: 't2',
                title: 'Real Number System',
                description: 'Properties of real numbers and number operations',
                duration: '2 weeks',
                objectives: [
                  'Classify numbers in the real number system',
                  'Understand properties of rational and irrational numbers',
                  'Perform operations with surds',
                  'Simplify expressions involving indices',
                ],
              },
              {
                id: 't3',
                title: 'Algebraic Expressions',
                description: 'Manipulation and simplification of algebraic expressions',
                duration: '3 weeks',
                objectives: [
                  'Expand and factorize algebraic expressions',
                  'Simplify complex algebraic fractions',
                  'Solve polynomial equations',
                  'Apply the remainder and factor theorems',
                ],
              },
              {
                id: 't4',
                title: 'Quadratic Functions',
                description: 'Study of quadratic equations and their graphs',
                duration: '4 weeks',
                objectives: [
                  'Solve quadratic equations by various methods',
                  'Analyze the nature of roots using discriminant',
                  'Sketch graphs of quadratic functions',
                  'Find maximum and minimum values',
                ],
              },
            ],
          },
          {
            id: 'term2',
            name: 'Second Term',
            description: 'Trigonometry and coordinate geometry',
            topics: [
              {
                id: 't5',
                title: 'Trigonometric Ratios',
                description: 'Fundamental trigonometric functions and identities',
                duration: '4 weeks',
                objectives: [
                  'Define trigonometric ratios for any angle',
                  'Prove and apply trigonometric identities',
                  'Solve trigonometric equations',
                  'Apply to real-world problems',
                ],
              },
              {
                id: 't6',
                title: 'Coordinate Geometry I',
                description: 'Lines, distances, and basic coordinate concepts',
                duration: '3 weeks',
                objectives: [
                  'Calculate distance between two points',
                  'Find midpoint of a line segment',
                  'Determine gradients and equations of lines',
                  'Analyze parallel and perpendicular lines',
                ],
              },
              {
                id: 't7',
                title: 'Sequences and Series',
                description: 'Arithmetic and geometric progressions',
                duration: '4 weeks',
                objectives: [
                  'Identify arithmetic and geometric sequences',
                  'Find nth terms of sequences',
                  'Calculate sums of series',
                  'Solve real-world sequence problems',
                ],
              },
            ],
          },
          {
            id: 'term3',
            name: 'Third Term',
            description: 'Statistics and probability foundations',
            topics: [
              {
                id: 't8',
                title: 'Statistics I',
                description: 'Data collection, presentation, and measures of central tendency',
                duration: '4 weeks',
                objectives: [
                  'Collect and organize statistical data',
                  'Present data using charts and graphs',
                  'Calculate mean, median, and mode',
                  'Interpret statistical measures',
                ],
              },
              {
                id: 't9',
                title: 'Probability I',
                description: 'Basic probability concepts and calculations',
                duration: '4 weeks',
                objectives: [
                  'Understand probability terminology',
                  'Calculate simple probabilities',
                  'Apply addition and multiplication rules',
                  'Solve problems using probability trees',
                ],
              },
              {
                id: 't10',
                title: 'Vectors in 2D',
                description: 'Introduction to vector quantities and operations',
                duration: '3 weeks',
                objectives: [
                  'Represent vectors in component form',
                  'Perform vector addition and subtraction',
                  'Calculate magnitude and direction',
                  'Apply vectors to geometry problems',
                ],
              },
            ],
          },
        ],
      },
      {
        id: 'year2',
        name: 'Year 2 (SHS 2)',
        terms: [
          {
            id: 'term1',
            name: 'First Term',
            description: 'Advanced algebra and functions',
            topics: [
              {
                id: 't11',
                title: 'Polynomials',
                description: 'Advanced polynomial operations and theorems',
                duration: '3 weeks',
                objectives: [
                  'Divide polynomials using various methods',
                  'Apply remainder and factor theorems',
                  'Solve polynomial equations',
                  'Sketch polynomial graphs',
                ],
              },
              {
                id: 't12',
                title: 'Rational Functions',
                description: 'Study of functions with polynomial numerator and denominator',
                duration: '3 weeks',
                objectives: [
                  'Identify domain and range',
                  'Find asymptotes and intercepts',
                  'Sketch rational function graphs',
                  'Solve rational equations and inequalities',
                ],
              },
              {
                id: 't13',
                title: 'Indices and Logarithms',
                description: 'Laws of indices and logarithmic functions',
                duration: '4 weeks',
                objectives: [
                  'Apply laws of indices',
                  'Convert between exponential and logarithmic forms',
                  'Solve exponential and logarithmic equations',
                  'Apply to real-world problems',
                ],
              },
            ],
          },
          {
            id: 'term2',
            name: 'Second Term',
            description: 'Calculus introduction and applications',
            topics: [
              {
                id: 't14',
                title: 'Limits and Continuity',
                description: 'Foundation concepts for calculus',
                duration: '2 weeks',
                objectives: [
                  'Understand the concept of limits',
                  'Evaluate limits algebraically',
                  'Identify continuous and discontinuous functions',
                  'Apply limits to rate problems',
                ],
              },
              {
                id: 't15',
                title: 'Differentiation I',
                description: 'Basic differentiation techniques',
                duration: '5 weeks',
                objectives: [
                  'Differentiate from first principles',
                  'Apply differentiation rules',
                  'Find gradients and tangent equations',
                  'Solve rate of change problems',
                ],
              },
              {
                id: 't16',
                title: 'Applications of Differentiation',
                description: 'Practical applications of derivatives',
                duration: '4 weeks',
                objectives: [
                  'Find maximum and minimum values',
                  'Solve optimization problems',
                  'Analyze motion using calculus',
                  'Sketch curves using derivatives',
                ],
              },
            ],
          },
          {
            id: 'term3',
            name: 'Third Term',
            description: 'Integration and further applications',
            topics: [
              {
                id: 't17',
                title: 'Integration I',
                description: 'Anti-differentiation and basic integration',
                duration: '4 weeks',
                objectives: [
                  'Understand integration as reverse of differentiation',
                  'Apply basic integration rules',
                  'Evaluate definite integrals',
                  'Calculate areas under curves',
                ],
              },
              {
                id: 't18',
                title: 'Coordinate Geometry II',
                description: 'Circles and conic sections',
                duration: '4 weeks',
                objectives: [
                  'Write equations of circles',
                  'Find intersections of lines and circles',
                  'Understand basic conic sections',
                  'Solve geometric problems algebraically',
                ],
              },
              {
                id: 't19',
                title: 'Matrices I',
                description: 'Introduction to matrix algebra',
                duration: '3 weeks',
                objectives: [
                  'Perform matrix operations',
                  'Find determinants and inverses',
                  'Solve systems of linear equations',
                  'Apply matrices to transformations',
                ],
              },
            ],
          },
        ],
      },
      {
        id: 'year3',
        name: 'Year 3 (SHS 3)',
        terms: [
          {
            id: 'term1',
            name: 'First Term',
            description: 'Advanced calculus and applications',
            topics: [
              {
                id: 't20',
                title: 'Differentiation II',
                description: 'Advanced differentiation techniques',
                duration: '4 weeks',
                objectives: [
                  'Differentiate trigonometric functions',
                  'Apply chain rule and product rule',
                  'Differentiate exponential and logarithmic functions',
                  'Solve complex rate problems',
                ],
              },
              {
                id: 't21',
                title: 'Integration II',
                description: 'Advanced integration methods',
                duration: '4 weeks',
                objectives: [
                  'Integrate by substitution',
                  'Apply integration by parts',
                  'Integrate trigonometric functions',
                  'Solve differential equations',
                ],
              },
              {
                id: 't22',
                title: 'Further Trigonometry',
                description: 'Advanced trigonometric concepts',
                duration: '3 weeks',
                objectives: [
                  'Use compound angle formulae',
                  'Apply double angle formulae',
                  'Solve complex trigonometric equations',
                  'Prove advanced identities',
                ],
              },
            ],
          },
          {
            id: 'term2',
            name: 'Second Term',
            description: 'Statistics and probability advanced',
            topics: [
              {
                id: 't23',
                title: 'Statistics II',
                description: 'Measures of dispersion and regression',
                duration: '4 weeks',
                objectives: [
                  'Calculate variance and standard deviation',
                  'Understand normal distribution',
                  'Perform linear regression analysis',
                  'Interpret correlation coefficients',
                ],
              },
              {
                id: 't24',
                title: 'Probability II',
                description: 'Advanced probability concepts',
                duration: '4 weeks',
                objectives: [
                  'Apply conditional probability',
                  'Use Bayes theorem',
                  'Understand probability distributions',
                  'Solve complex probability problems',
                ],
              },
              {
                id: 't25',
                title: 'Vectors II',
                description: 'Advanced vector operations',
                duration: '3 weeks',
                objectives: [
                  'Work with 3D vectors',
                  'Calculate scalar and vector products',
                  'Apply vectors to mechanics',
                  'Solve geometric problems using vectors',
                ],
              },
            ],
          },
          {
            id: 'term3',
            name: 'Third Term',
            description: 'Revision and exam preparation',
            topics: [
              {
                id: 't26',
                title: 'Comprehensive Review',
                description: 'Review of all major topics',
                duration: '4 weeks',
                objectives: [
                  'Review algebraic techniques',
                  'Practice calculus problems',
                  'Revise statistics and probability',
                  'Master coordinate geometry',
                ],
              },
              {
                id: 't27',
                title: 'WASSCE Preparation',
                description: 'Exam techniques and past paper practice',
                duration: '6 weeks',
                objectives: [
                  'Practice past WASSCE questions',
                  'Master exam time management',
                  'Learn answer presentation techniques',
                  'Build confidence for final exams',
                ],
              },
            ],
          },
        ],
      },
    ],
    // Core Mathematics syllabus (SHS 1-3)
    'core-mathematics': [
      {
        id: 'year1',
        name: 'Year 1 (SHS 1)',
        terms: [
          {
            id: 'term1',
            name: 'First Term',
            description: 'Foundation concepts and number systems',
            topics: [
              {
                id: 'cm1',
                title: 'Sets and Operations on Sets',
                description: 'Introduction to set theory, Venn diagrams, and set operations',
                duration: '3 weeks',
                objectives: [
                  'Define and identify different types of sets (finite, infinite, empty, universal)',
                  'Perform operations on sets (union, intersection, complement, difference)',
                  'Use Venn diagrams to solve problems involving up to three sets',
                  'Apply set theory to real-world scenarios and word problems',
                ],
              },
              {
                id: 'cm2',
                title: 'Real Number System',
                description: 'Classification and properties of real numbers',
                duration: '2 weeks',
                objectives: [
                  'Classify numbers as natural, whole, integers, rational, or irrational',
                  'Understand properties of real numbers (commutative, associative, distributive)',
                  'Represent numbers on the number line',
                  'Perform operations with different types of real numbers',
                ],
              },
              {
                id: 'cm3',
                title: 'Algebraic Expressions',
                description: 'Manipulation and simplification of algebraic expressions',
                duration: '3 weeks',
                objectives: [
                  'Expand and factorize algebraic expressions',
                  'Simplify algebraic fractions',
                  'Perform operations on polynomials',
                  'Apply algebraic identities (a+b)², (a-b)², (a+b)(a-b)',
                ],
              },
              {
                id: 'cm4',
                title: 'Surds',
                description: 'Operations involving surds and rationalization',
                duration: '2 weeks',
                objectives: [
                  'Simplify surds and express in simplest form',
                  'Perform addition, subtraction, multiplication of surds',
                  'Rationalize denominators containing surds',
                  'Solve equations involving surds',
                ],
              },
              {
                id: 'cm5',
                title: 'Number Bases',
                description: 'Conversion and operations in different number bases',
                duration: '2 weeks',
                objectives: [
                  'Convert numbers between different bases (binary, octal, decimal)',
                  'Perform addition and subtraction in various bases',
                  'Perform multiplication and division in various bases',
                  'Apply number bases to computer science concepts',
                ],
              },
            ],
          },
          {
            id: 'term2',
            name: 'Second Term',
            description: 'Functions, geometry, and equations',
            topics: [
              {
                id: 'cm6',
                title: 'Relations and Functions',
                description: 'Understanding relations, functions, and their representations',
                duration: '3 weeks',
                objectives: [
                  'Distinguish between relations and functions',
                  'Identify domain, co-domain, and range',
                  'Represent functions using ordered pairs, tables, and graphs',
                  'Identify types of functions (one-to-one, onto, many-to-one)',
                ],
              },
              {
                id: 'cm7',
                title: 'Plane Geometry (Fundamentals)',
                description: 'Basic geometric concepts, angles, and triangles',
                duration: '3 weeks',
                objectives: [
                  'Understand points, lines, line segments, and rays',
                  'Classify and measure angles (acute, right, obtuse, reflex)',
                  'Apply properties of parallel lines cut by a transversal',
                  'Prove and apply properties of triangles (angle sum, exterior angle)',
                ],
              },
              {
                id: 'cm8',
                title: 'Linear Equations and Inequalities',
                description: 'Solving linear equations and representing inequalities',
                duration: '3 weeks',
                objectives: [
                  'Solve linear equations in one variable',
                  'Solve and graph linear inequalities',
                  'Solve word problems involving linear equations',
                  'Represent solutions on the number line',
                ],
              },
              {
                id: 'cm9',
                title: 'Bearing and Vectors in a Plane',
                description: 'Compass bearing and introduction to vectors',
                duration: '3 weeks',
                objectives: [
                  'Read and interpret compass bearings',
                  'Calculate distances and angles using bearings',
                  'Represent vectors graphically and in component form',
                  'Perform basic vector addition and subtraction',
                ],
              },
            ],
          },
          {
            id: 'term3',
            name: 'Third Term',
            description: 'Statistics, transformations, and commercial arithmetic',
            topics: [
              {
                id: 'cm10',
                title: 'Statistics I (Descriptive Statistics)',
                description: 'Data collection, presentation, and measures of central tendency',
                duration: '4 weeks',
                objectives: [
                  'Collect and organize ungrouped data',
                  'Present data using bar charts, pie charts, and pictograms',
                  'Calculate mean, median, and mode for ungrouped data',
                  'Interpret statistical measures in context',
                ],
              },
              {
                id: 'cm11',
                title: 'Rigid Motion I (Basic Transformations)',
                description: 'Introduction to geometric transformations',
                duration: '3 weeks',
                objectives: [
                  'Perform and identify reflections',
                  'Perform and identify rotations about a point',
                  'Perform and identify translations',
                  'Describe transformations using coordinates',
                ],
              },
              {
                id: 'cm12',
                title: 'Ratio and Rates',
                description: 'Understanding and applying ratios and rates',
                duration: '2 weeks',
                objectives: [
                  'Express quantities as ratios in simplest form',
                  'Divide quantities in given ratios',
                  'Understand and calculate rates (speed, unit price)',
                  'Solve word problems involving ratio and rates',
                ],
              },
              {
                id: 'cm13',
                title: 'Percentages I',
                description: 'Basic percentage calculations and applications',
                duration: '2 weeks',
                objectives: [
                  'Convert between fractions, decimals, and percentages',
                  'Calculate percentage increase and decrease',
                  'Apply percentages to profit and loss',
                  'Solve real-world percentage problems',
                ],
              },
            ],
          },
        ],
      },
      {
        id: 'year2',
        name: 'Year 2 (SHS 2)',
        terms: [
          {
            id: 'term1',
            name: 'First Term',
            description: 'Modular arithmetic, indices, and equations',
            topics: [
              {
                id: 'cm14',
                title: 'Modular Arithmetic',
                description: 'Arithmetic operations in modular systems',
                duration: '3 weeks',
                objectives: [
                  'Understand the concept of modular arithmetic',
                  'Perform addition and subtraction in modular systems',
                  'Perform multiplication in modular systems',
                  'Solve simple equations in modular arithmetic',
                ],
              },
              {
                id: 'cm15',
                title: 'Indices and Logarithms',
                description: 'Laws of indices and introduction to logarithms',
                duration: '4 weeks',
                objectives: [
                  'Apply laws of indices (multiplication, division, power)',
                  'Simplify expressions involving indices',
                  'Understand the relationship between indices and logarithms',
                  'Use logarithm tables and calculators for calculations',
                ],
              },
              {
                id: 'cm16',
                title: 'Simultaneous Linear Equations',
                description: 'Solving systems of linear equations',
                duration: '3 weeks',
                objectives: [
                  'Solve simultaneous equations by substitution method',
                  'Solve simultaneous equations by elimination method',
                  'Solve simultaneous equations graphically',
                  'Apply to word problems involving two unknowns',
                ],
              },
              {
                id: 'cm17',
                title: 'Percentages II',
                description: 'Compound interest and advanced percentage applications',
                duration: '2 weeks',
                objectives: [
                  'Calculate simple and compound interest',
                  'Apply compound interest formula',
                  'Solve problems involving depreciation',
                  'Calculate hire purchase and installment payments',
                ],
              },
            ],
          },
          {
            id: 'term2',
            name: 'Second Term',
            description: 'Variation, statistics, and quadratic functions',
            topics: [
              {
                id: 'cm18',
                title: 'Variation (Direct and Inverse)',
                description: 'Understanding different types of variation',
                duration: '3 weeks',
                objectives: [
                  'Identify and solve direct variation problems',
                  'Identify and solve inverse variation problems',
                  'Solve joint and partial variation problems',
                  'Apply variation to real-world situations',
                ],
              },
              {
                id: 'cm19',
                title: 'Statistics II (Grouped Data)',
                description: 'Statistical analysis of grouped data',
                duration: '4 weeks',
                objectives: [
                  'Construct frequency distribution tables',
                  'Calculate mean, median, and mode for grouped data',
                  'Draw and interpret histograms and frequency polygons',
                  'Calculate cumulative frequency and draw ogives',
                ],
              },
              {
                id: 'cm20',
                title: 'Quadratic Functions and Equations',
                description: 'Study of quadratic expressions, equations, and graphs',
                duration: '4 weeks',
                objectives: [
                  'Factorize quadratic expressions',
                  'Solve quadratic equations by factorization',
                  'Solve quadratic equations using the quadratic formula',
                  'Sketch and interpret graphs of quadratic functions',
                ],
              },
            ],
          },
          {
            id: 'term3',
            name: 'Third Term',
            description: 'Mensuration, geometry, trigonometry, and sequences',
            topics: [
              {
                id: 'cm21',
                title: 'Mensuration I (Area and Volume Basics)',
                description: 'Calculating areas and volumes of basic shapes',
                duration: '3 weeks',
                objectives: [
                  'Calculate areas of rectangles, triangles, circles, and trapeziums',
                  'Calculate volumes of cubes, cuboids, cylinders, and cones',
                  'Calculate surface areas of 3D shapes',
                  'Solve real-world mensuration problems',
                ],
              },
              {
                id: 'cm22',
                title: 'Plane Geometry II (Circle Theorems)',
                description: 'Properties and theorems related to circles',
                duration: '3 weeks',
                objectives: [
                  'Apply angle in a semicircle theorem',
                  'Apply angles in the same segment theorem',
                  'Apply cyclic quadrilateral properties',
                  'Apply tangent and chord properties',
                ],
              },
              {
                id: 'cm23',
                title: 'Trigonometry I (Ratios and Applications)',
                description: 'Trigonometric ratios and solving triangles',
                duration: '4 weeks',
                objectives: [
                  'Define sine, cosine, and tangent ratios',
                  'Find trigonometric ratios of special angles (30°, 45°, 60°)',
                  'Solve right-angled triangles using trigonometry',
                  'Apply sine and cosine rules to any triangle',
                ],
              },
              {
                id: 'cm24',
                title: 'Sequences and Series',
                description: 'Arithmetic and geometric progressions',
                duration: '3 weeks',
                objectives: [
                  'Identify arithmetic sequences and find nth term',
                  'Calculate sum of arithmetic series',
                  'Identify geometric sequences and find nth term',
                  'Calculate sum of geometric series (finite)',
                ],
              },
              {
                id: 'cm25',
                title: 'Rigid Motion II and Enlargement',
                description: 'Combined transformations and enlargement',
                duration: '2 weeks',
                objectives: [
                  'Combine two or more transformations',
                  'Perform enlargement with positive scale factors',
                  'Perform enlargement with negative scale factors',
                  'Describe single transformations equivalent to combined ones',
                ],
              },
            ],
          },
        ],
      },
      {
        id: 'year3',
        name: 'Year 3 (SHS 3)',
        terms: [
          {
            id: 'term1',
            name: 'First Term',
            description: 'Constructions and advanced mensuration',
            topics: [
              {
                id: 'cm26',
                title: 'Constructions (Ruler and Compass Work)',
                description: 'Geometric constructions using ruler and compass',
                duration: '4 weeks',
                objectives: [
                  'Construct angles of 30°, 45°, 60°, 90° using compass',
                  'Bisect lines and angles accurately',
                  'Construct perpendicular and parallel lines',
                  'Construct triangles given various conditions',
                  'Construct loci (equidistant from points and lines)',
                ],
              },
              {
                id: 'cm27',
                title: 'Mensuration II (Composite Solids)',
                description: 'Advanced surface area and volume calculations',
                duration: '4 weeks',
                objectives: [
                  'Calculate surface area of composite solids',
                  'Calculate volume of composite solids',
                  'Calculate surface area and volume of spheres and hemispheres',
                  'Calculate surface area and volume of pyramids and frustums',
                  'Solve problems involving sectors and segments of circles',
                ],
              },
              {
                id: 'cm28',
                title: 'Logical Reasoning',
                description: 'Problem reasoning and logic skills',
                duration: '3 weeks',
                objectives: [
                  'Identify logical statements and their negations',
                  'Construct truth tables for compound statements',
                  'Understand logical implications and equivalences',
                  'Apply logical reasoning to mathematical proofs',
                  'Solve problems using deductive and inductive reasoning',
                ],
              },
            ],
          },
          {
            id: 'term2',
            name: 'Second Term',
            description: 'Advanced trigonometry and comprehensive review',
            topics: [
              {
                id: 'cm29',
                title: 'Trigonometry II (Advanced Applications)',
                description: 'Graphs, identities, and advanced problem solving',
                duration: '4 weeks',
                objectives: [
                  'Sketch graphs of sine, cosine, and tangent functions',
                  'Solve trigonometric equations',
                  'Apply trigonometry to 3D problems',
                  'Solve problems involving angles of elevation and depression',
                  'Use area of triangle formula (½abSinC)',
                ],
              },
              {
                id: 'cm30',
                title: 'Comprehensive Review - Algebra',
                description: 'Review of all algebraic topics',
                duration: '3 weeks',
                objectives: [
                  'Revise algebraic expressions and factorization',
                  'Practice equations (linear, simultaneous, quadratic)',
                  'Review indices, logarithms, and surds',
                  'Master variation and algebraic fractions',
                ],
              },
              {
                id: 'cm31',
                title: 'Comprehensive Review - Geometry & Mensuration',
                description: 'Review of geometry and measurement topics',
                duration: '3 weeks',
                objectives: [
                  'Revise plane geometry and circle theorems',
                  'Practice mensuration calculations',
                  'Review constructions and loci',
                  'Master coordinate geometry concepts',
                ],
              },
            ],
          },
          {
            id: 'term3',
            name: 'Third Term',
            description: 'Final revision and WASSCE preparation',
            topics: [
              {
                id: 'cm32',
                title: 'Comprehensive Review - Statistics & Probability',
                description: 'Review of statistics and probability',
                duration: '2 weeks',
                objectives: [
                  'Revise measures of central tendency and dispersion',
                  'Practice histogram and ogive interpretation',
                  'Review probability calculations',
                  'Master data presentation techniques',
                ],
              },
              {
                id: 'cm33',
                title: 'WASSCE Past Questions Practice',
                description: 'Intensive practice with past examination questions',
                duration: '4 weeks',
                objectives: [
                  'Practice Paper 1 (Objective) questions',
                  'Practice Paper 2 (Essay) questions',
                  'Master time management strategies',
                  'Learn presentation and marking scheme techniques',
                ],
              },
              {
                id: 'cm34',
                title: 'Final Preparation',
                description: 'Last-minute revision and exam readiness',
                duration: '2 weeks',
                objectives: [
                  'Review commonly examined topics',
                  'Address weak areas identified in practice',
                  'Build confidence and reduce exam anxiety',
                  'Prepare materials and finalize strategies',
                ],
              },
            ],
          },
        ],
      },
    ],
    // Default syllabus for other subjects
    'default': [
      {
        id: 'year1',
        name: 'Year 1 (SHS 1)',
        terms: [
          {
            id: 'term1',
            name: 'First Term',
            description: 'Foundation concepts',
            topics: [
              {
                id: 't1',
                title: 'Introduction to the Subject',
                description: 'Basic concepts and fundamentals',
                duration: '4 weeks',
                objectives: [
                  'Understand core concepts',
                  'Learn foundational principles',
                  'Apply basic techniques',
                  'Build problem-solving skills',
                ],
              },
              {
                id: 't2',
                title: 'Core Principles',
                description: 'Essential principles and theories',
                duration: '4 weeks',
                objectives: [
                  'Master fundamental theories',
                  'Apply principles to problems',
                  'Analyze and interpret data',
                  'Develop critical thinking',
                ],
              },
            ],
          },
          {
            id: 'term2',
            name: 'Second Term',
            description: 'Building on foundations',
            topics: [
              {
                id: 't3',
                title: 'Intermediate Concepts',
                description: 'Building on foundational knowledge',
                duration: '4 weeks',
                objectives: [
                  'Expand understanding of core topics',
                  'Connect concepts across chapters',
                  'Solve intermediate-level problems',
                  'Prepare for advanced topics',
                ],
              },
            ],
          },
          {
            id: 'term3',
            name: 'Third Term',
            description: 'Application and practice',
            topics: [
              {
                id: 't4',
                title: 'Practical Applications',
                description: 'Real-world applications of learned concepts',
                duration: '4 weeks',
                objectives: [
                  'Apply knowledge to real scenarios',
                  'Develop practical skills',
                  'Solve complex problems',
                  'Prepare for next level',
                ],
              },
            ],
          },
        ],
      },
    ],
  };

  return syllabusTemplates[subjectSlug] || syllabusTemplates['default'];
};

interface TermCardProps {
  term: Term;
  color: string;
  backgroundColor: string;
  isExpanded: boolean;
  onToggle: () => void;
  termIndex: number;
}

const TermCard = ({ term, color, backgroundColor, isExpanded, onToggle, termIndex }: TermCardProps) => {
  const rotateAnim = useRef(new Animated.Value(isExpanded ? 1 : 0)).current;
  const heightAnim = useRef(new Animated.Value(isExpanded ? 1 : 0)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(rotateAnim, {
        toValue: isExpanded ? 1 : 0,
        duration: 300,
        useNativeDriver: true,
      }),
      Animated.timing(heightAnim, {
        toValue: isExpanded ? 1 : 0,
        duration: 300,
        useNativeDriver: false,
      }),
    ]).start();
  }, [isExpanded]);

  const rotation = rotateAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '180deg'],
  });

  const completedTopics = term.topics.filter(t => t.completed).length;
  const totalTopics = term.topics.length;
  const progress = (completedTopics / totalTopics) * 100;

  return (
    <View style={styles.termCard}>
      <TouchableOpacity onPress={onToggle} activeOpacity={0.7}>
        <View style={styles.termHeader}>
          <View style={[styles.termIconContainer, { backgroundColor }]}>
            <Calendar size={20} color={color} />
          </View>
          <View style={styles.termInfo}>
            <Text style={styles.termName}>{term.name}</Text>
            <Text style={styles.termDescription}>{term.description}</Text>
            <View style={styles.termMeta}>
              <View style={styles.termMetaItem}>
                <Layers size={12} color="#8E8E93" />
                <Text style={styles.termMetaText}>{totalTopics} topics</Text>
              </View>
            </View>
          </View>
          <Animated.View style={{ transform: [{ rotate: rotation }] }}>
            <ChevronDown size={24} color={color} />
          </Animated.View>
        </View>

        {/* Progress bar */}
        <View style={styles.progressContainer}>
          <View style={styles.progressBar}>
            <View style={[styles.progressFill, { width: `${progress}%`, backgroundColor: color }]} />
          </View>
          <Text style={styles.progressText}>{completedTopics}/{totalTopics}</Text>
        </View>
      </TouchableOpacity>

      {isExpanded && (
        <View style={styles.topicsContainer}>
          {term.topics.map((topic, index) => (
            <TopicItem
              key={topic.id}
              topic={topic}
              color={color}
              backgroundColor={backgroundColor}
              isLast={index === term.topics.length - 1}
              index={index}
            />
          ))}
        </View>
      )}
    </View>
  );
};

interface TopicItemProps {
  topic: Topic;
  color: string;
  backgroundColor: string;
  isLast: boolean;
  index: number;
}

const TopicItem = ({ topic, color, backgroundColor, isLast, index }: TopicItemProps) => {
  const [showObjectives, setShowObjectives] = useState(false);
  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 300,
      delay: index * 100,
      useNativeDriver: true,
    }).start();
  }, []);

  return (
    <Animated.View style={[styles.topicItem, !isLast && styles.topicItemBorder, { opacity: fadeAnim }]}>
      <TouchableOpacity
        onPress={() => setShowObjectives(!showObjectives)}
        activeOpacity={0.7}
      >
        <View style={styles.topicHeader}>
          <View style={styles.topicNumberContainer}>
            <View style={[styles.topicNumber, { backgroundColor }]}>
              <Text style={[styles.topicNumberText, { color }]}>{index + 1}</Text>
            </View>
            {!isLast && <View style={[styles.topicLine, { backgroundColor: `${color}30` }]} />}
          </View>
          <View style={styles.topicContent}>
            <Text style={styles.topicTitle}>{topic.title}</Text>
            <Text style={styles.topicDescription}>{topic.description}</Text>
            <View style={styles.topicMeta}>
              <View style={[styles.durationBadge, { backgroundColor }]}>
                <Clock size={12} color={color} />
                <Text style={[styles.durationText, { color }]}>{topic.duration}</Text>
              </View>
              <View style={styles.objectivesToggle}>
                <Text style={[styles.objectivesToggleText, { color }]}>
                  {showObjectives ? 'Hide' : 'View'} objectives
                </Text>
                <ChevronRight
                  size={14}
                  color={color}
                  style={{ transform: [{ rotate: showObjectives ? '90deg' : '0deg' }] }}
                />
              </View>
            </View>
          </View>
        </View>
      </TouchableOpacity>

      {showObjectives && (
        <View style={styles.objectivesContainer}>
          <Text style={styles.objectivesTitle}>Learning Objectives</Text>
          {topic.objectives.map((objective, idx) => (
            <View key={idx} style={styles.objectiveItem}>
              <View style={[styles.objectiveBullet, { backgroundColor: color }]}>
                <Target size={10} color="#FFFFFF" />
              </View>
              <Text style={styles.objectiveText}>{objective}</Text>
            </View>
          ))}
        </View>
      )}
    </Animated.View>
  );
};

export default function SyllabusScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [loading, setLoading] = useState(true);
  const [syllabus, setSyllabus] = useState<Year[]>([]);
  const [dbSyllabus, setDbSyllabus] = useState<SyllabusYear[]>([]);
  const [useDatabase, setUseDatabase] = useState(false);
  const [expandedYear, setExpandedYear] = useState<string | null>('year1');
  const [expandedTerms, setExpandedTerms] = useState<Set<string>>(new Set(['term1']));
  const [expandedTopicObjectives, setExpandedTopicObjectives] = useState<Set<string>>(new Set());
  const [documents, setDocuments] = useState<UploadedDocument[]>([]);
  const [showDocumentModal, setShowDocumentModal] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const subjectSlug = id as string;
  const colors = subjectColors[subjectSlug] || { color: '#22592d', backgroundColor: '#E8F5E9' };
  const subjectName = subjectNames[subjectSlug] || 'Subject';

  // Load syllabus from database or fallback
  const loadSyllabus = useCallback(async (isRefresh = false) => {
    try {
      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }
      
      // Check if database has syllabus for this subject
      const hasSyllabus = await syllabusService.hasSyllabus(subjectSlug);
      
      if (hasSyllabus) {
        const dbData = await syllabusService.getSyllabusForSubject(subjectSlug);
        setDbSyllabus(dbData);
        setUseDatabase(true);
        
        // Only set expanded state on initial load, not refresh
        if (!isRefresh && dbData.length > 0) {
          setExpandedYear(dbData[0].id);
          if (dbData[0].terms && dbData[0].terms.length > 0) {
            setExpandedTerms(new Set([dbData[0].terms[0].id]));
          }
        }
      } else {
        // Use hardcoded fallback data
        setSyllabus(getSyllabusData(subjectSlug));
        setUseDatabase(false);
      }
    } catch (error) {
      console.log('Error loading syllabus, using fallback:', error);
      setSyllabus(getSyllabusData(subjectSlug));
      setUseDatabase(false);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [subjectSlug]);

  // Initial load
  useEffect(() => {
    loadSyllabus();
  }, [loadSyllabus]);

  // Reload when screen comes back into focus (e.g., after editing in admin)
  useFocusEffect(
    useCallback(() => {
      // Only refresh if we're using database (admin edits)
      if (useDatabase) {
        loadSyllabus(true);
      }
    }, [useDatabase, loadSyllabus])
  );

  // Pull to refresh handler
  const onRefresh = useCallback(() => {
    loadSyllabus(true);
  }, [loadSyllabus]);

  const handleDocumentPick = async () => {
    try {
      setUploading(true);
      const result = await DocumentPicker.getDocumentAsync({
        type: ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'text/plain'],
        copyToCacheDirectory: true,
        multiple: false,
      });

      if (!result.canceled && result.assets && result.assets.length > 0) {
        const file = result.assets[0];

        // Create a new document entry
        const newDocument: UploadedDocument = {
          id: `doc_${Date.now()}`,
          name: file.name,
          uri: file.uri,
          size: file.size || 0,
          mimeType: file.mimeType || 'application/octet-stream',
          uploadedAt: new Date(),
        };

        setDocuments(prev => [...prev, newDocument]);
        Alert.alert('Success', `"${file.name}" has been added to your syllabus documents.`);
      }
    } catch (error) {
      console.error('Error picking document:', error);
      Alert.alert('Error', 'Failed to upload document. Please try again.');
    } finally {
      setUploading(false);
    }
  };

  const handleDeleteDocument = (docId: string) => {
    Alert.alert(
      'Delete Document',
      'Are you sure you want to remove this document?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            setDocuments(prev => prev.filter(d => d.id !== docId));
          },
        },
      ]
    );
  };

  const handleOpenDocument = async (doc: UploadedDocument) => {
    try {
      const fileInfo = await FileSystem.getInfoAsync(doc.uri);
      if (fileInfo.exists) {
        // On iOS/Android, we can use Linking to open the file
        await Linking.openURL(doc.uri);
      } else {
        Alert.alert('Error', 'Document file not found.');
      }
    } catch (error) {
      console.error('Error opening document:', error);
      Alert.alert('Error', 'Unable to open document.');
    }
  };

  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
  };

  const getFileIcon = (mimeType: string) => {
    if (mimeType.includes('pdf')) return FileText;
    if (mimeType.includes('word') || mimeType.includes('document')) return File;
    return FileText;
  };

  const toggleTerm = (termId: string) => {
    setExpandedTerms(prev => {
      const newSet = new Set(prev);
      if (newSet.has(termId)) {
        newSet.delete(termId);
      } else {
        newSet.add(termId);
      }
      return newSet;
    });
  };

  const toggleTopicObjectives = (topicId: string) => {
    setExpandedTopicObjectives(prev => {
      const newSet = new Set(prev);
      if (newSet.has(topicId)) {
        newSet.delete(topicId);
      } else {
        newSet.add(topicId);
      }
      return newSet;
    });
  };

  // Calculate stats based on data source
  const displayYears = useDatabase ? dbSyllabus : syllabus;
  const totalYears = displayYears.length;
  const totalTopics = useDatabase
    ? dbSyllabus.reduce((acc, year) => 
        acc + (year.terms?.reduce((termAcc, term) => termAcc + (term.topics?.length || 0), 0) || 0), 0)
    : syllabus.reduce((acc, year) => 
        acc + year.terms.reduce((termAcc, term) => termAcc + term.topics.length, 0), 0);

  // Helper to get all topics for a year (flattened from all terms)
  const getTopicsForYear = (year: SyllabusYear | Year): SyllabusTopic[] | Topic[] => {
    const allTopics: (SyllabusTopic | Topic)[] = [];
    (year.terms || []).forEach((term: any) => {
      (term.topics || []).forEach((topic: any) => {
        allTopics.push(topic);
      });
    });
    return allTopics;
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.loadingScreen}>
        <StatusBar barStyle="dark-content" />
        <ActivityIndicator size="large" color={THEME.primary} />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" />
      <ScrollView 
        style={styles.scrollView} 
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={THEME.primary}
            colors={[THEME.primary]}
          />
        }
      >
        {/* Header with Dark Slate Theme */}
        <LinearGradient
          colors={[THEME.slate, THEME.slateMid, THEME.slateLight]}
          style={styles.headerGradient}
        >
          {/* Decorative patterns */}
          <View style={styles.headerPatterns}>
            <View style={styles.patternCircle1} />
            <View style={styles.patternCircle2} />
          </View>

          <View style={styles.headerNav}>
            <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
              <ArrowLeft size={22} color="#FFFFFF" strokeWidth={2} />
            </TouchableOpacity>
            <Text style={styles.headerTitle}>Syllabus</Text>
            <View style={styles.headerRightButtons}>
              {/* Admin button - navigates to admin screen */}
              <TouchableOpacity
                style={styles.adminButton}
                onPress={() => router.push(`/subject/${subjectSlug}/syllabus-admin` as any)}
              >
                <Settings size={20} color="#FFFFFF" strokeWidth={2} />
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.uploadButton}
                onPress={() => setShowDocumentModal(true)}
              >
                <Upload size={20} color="#FFFFFF" strokeWidth={2} />
              </TouchableOpacity>
            </View>
          </View>

          <View style={styles.headerContent}>
            {/* Icon with gradient */}
            <LinearGradient
              colors={[THEME.primary, THEME.primaryLight]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.syllabusIconLarge}
            >
              <BookMarked size={32} color="#FFFFFF" strokeWidth={1.8} />
            </LinearGradient>
            <Text style={styles.subjectName}>{subjectName}</Text>
            <Text style={styles.syllabusSubtitle}>Complete Course Syllabus</Text>

            {/* Stats Row */}
            <View style={styles.statsRow}>
              <View style={styles.statBox}>
                <View style={styles.statIconBg}>
                  <Calendar size={16} color={THEME.white} />
                </View>
                <View>
                  <Text style={styles.statNumber}>{totalYears}</Text>
                  <Text style={styles.statLabel}>Years</Text>
                </View>
              </View>
              <View style={styles.statDivider} />
              <View style={styles.statBox}>
                <View style={styles.statIconBg}>
                  <BookOpen size={16} color={THEME.white} />
                </View>
                <View>
                  <Text style={styles.statNumber}>{totalTopics}</Text>
                  <Text style={styles.statLabel}>Topics</Text>
                </View>
              </View>
            </View>
          </View>
        </LinearGradient>

        {/* Content */}
        <View style={styles.contentContainer}>
          {/* Uploaded Documents Section */}
          {documents.length > 0 && (
            <View style={styles.documentsSection}>
              <View style={styles.documentsSectionHeader}>
                <View style={styles.documentsSectionTitleRow}>
                  <FolderOpen size={20} color={THEME.primary} />
                  <Text style={[styles.documentsSectionTitle, { color: THEME.primary }]}>
                    My Documents
                  </Text>
                </View>
                <Text style={styles.documentsSectionCount}>{documents.length} file{documents.length !== 1 ? 's' : ''}</Text>
              </View>

              {documents.map((doc) => {
                const FileIcon = getFileIcon(doc.mimeType);
                return (
                  <TouchableOpacity
                    key={doc.id}
                    style={styles.documentItem}
                    onPress={() => handleOpenDocument(doc)}
                    activeOpacity={0.7}
                  >
                    <View style={[styles.documentIconContainer, { backgroundColor: '#E8F5E9' }]}>
                      <FileIcon size={24} color={THEME.primary} />
                    </View>
                    <View style={styles.documentInfo}>
                      <Text style={styles.documentName} numberOfLines={1}>{doc.name}</Text>
                      <Text style={styles.documentMeta}>
                        {formatFileSize(doc.size)} • {doc.uploadedAt.toLocaleDateString()}
                      </Text>
                    </View>
                    <TouchableOpacity
                      style={styles.documentDeleteButton}
                      onPress={() => handleDeleteDocument(doc.id)}
                    >
                      <Trash2 size={18} color="#EF4444" />
                    </TouchableOpacity>
                  </TouchableOpacity>
                );
              })}
            </View>
          )}

          {/* Years - Render from database or hardcoded data */}
          {useDatabase ? (
            // Database-backed syllabus
            <>
              {dbSyllabus.map((year, yearIndex) => {
                const yearTopics = getTopicsForYear(year) as SyllabusTopic[];
                return (
                <View key={year.id} style={styles.yearSection}>
                  <TouchableOpacity
                    onPress={() => setExpandedYear(expandedYear === year.id ? null : year.id)}
                    activeOpacity={0.7}
                  >
                    <View style={styles.yearHeader}>
                      <LinearGradient
                        colors={[THEME.primary, THEME.primaryLight]}
                        start={{ x: 0, y: 0 }}
                        end={{ x: 1, y: 1 }}
                        style={styles.yearIconContainer}
                      >
                        <GraduationCap size={26} color="#FFFFFF" strokeWidth={1.8} />
                      </LinearGradient>
                      <View style={styles.yearInfo}>
                        <Text style={styles.yearName}>{year.name}</Text>
                        <Text style={styles.yearMeta}>{yearTopics.length} topics</Text>
                      </View>
                      <ChevronRight
                        size={24}
                        color={THEME.primary}
                        style={{
                          transform: [{ rotate: expandedYear === year.id ? '90deg' : '0deg' }]
                        }}
                      />
                    </View>
                  </TouchableOpacity>

                  {expandedYear === year.id && (
                    <View style={styles.dbTopicsContainer}>
                      {yearTopics.map((topic, topicIndex) => (
                        <View key={topic.id} style={styles.dbTopicItem}>
                          <View style={styles.dbTopicRow}>
                            <View style={[styles.topicDot, { backgroundColor: colors.color }]} />
                            <View style={styles.dbTopicContent}>
                              <Text style={styles.dbTopicTitle}>{topic.title}</Text>
                              {topic.description && (
                                <Text style={styles.dbTopicDescription}>{topic.description}</Text>
                              )}
                              <View style={styles.topicMeta}>
                                <View style={[styles.durationBadge, { backgroundColor: colors.backgroundColor }]}>
                                  <Clock size={12} color={colors.color} />
                                  <Text style={[styles.durationText, { color: colors.color }]}>
                                    {topic.duration || '2 weeks'}
                                  </Text>
                                </View>
                                {topic.objectives && topic.objectives.length > 0 && (
                                  <TouchableOpacity
                                    style={styles.objectivesToggle}
                                    onPress={() => toggleTopicObjectives(topic.id)}
                                    activeOpacity={0.7}
                                  >
                                    <Text style={[styles.objectivesToggleText, { color: colors.color }]}>
                                      {expandedTopicObjectives.has(topic.id) ? 'Hide' : 'View'} objectives
                                    </Text>
                                    <ChevronRight
                                      size={14}
                                      color={colors.color}
                                      style={{ transform: [{ rotate: expandedTopicObjectives.has(topic.id) ? '90deg' : '0deg' }] }}
                                    />
                                  </TouchableOpacity>
                                )}
                              </View>
                              {expandedTopicObjectives.has(topic.id) && topic.objectives && topic.objectives.length > 0 && (
                                <View style={styles.objectivesContainer}>
                                  <Text style={styles.objectivesTitle}>Learning Objectives</Text>
                                  {topic.objectives.map((obj, idx) => (
                                    <View key={idx} style={styles.objectiveItem}>
                                      <View style={[styles.objectiveBullet, { backgroundColor: colors.color }]}>
                                        <Target size={10} color="#FFFFFF" />
                                      </View>
                                      <Text style={styles.objectiveText}>{obj}</Text>
                                    </View>
                                  ))}
                                </View>
                              )}
                            </View>
                          </View>
                        </View>
                      ))}
                    </View>
                  )}
                </View>
                );
              })}
            </>
          ) : (
            // Hardcoded fallback syllabus
            syllabus.map((year, yearIndex) => {
              const yearTopics = getTopicsForYear(year) as Topic[];
              return (
              <View key={year.id} style={styles.yearSection}>
                <TouchableOpacity
                  onPress={() => setExpandedYear(expandedYear === year.id ? null : year.id)}
                  activeOpacity={0.7}
                >
                  <View style={styles.yearHeader}>
                    <LinearGradient
                      colors={[THEME.primary, THEME.primaryLight]}
                      start={{ x: 0, y: 0 }}
                      end={{ x: 1, y: 1 }}
                      style={styles.yearIconContainer}
                    >
                      <GraduationCap size={26} color="#FFFFFF" strokeWidth={1.8} />
                    </LinearGradient>
                    <View style={styles.yearInfo}>
                      <Text style={styles.yearName}>{year.name}</Text>
                      <Text style={styles.yearMeta}>{yearTopics.length} topics</Text>
                    </View>
                    <ChevronRight
                      size={24}
                      color={THEME.primary}
                      style={{
                        transform: [{ rotate: expandedYear === year.id ? '90deg' : '0deg' }]
                      }}
                    />
                  </View>
                </TouchableOpacity>

                {expandedYear === year.id && (
                  <View style={styles.dbTopicsContainer}>
                    {yearTopics.map((topic, topicIndex) => (
                      <View key={topic.id} style={styles.dbTopicItem}>
                        <View style={styles.dbTopicRow}>
                          <View style={[styles.topicDot, { backgroundColor: colors.color }]} />
                          <View style={styles.dbTopicContent}>
                            <Text style={styles.dbTopicTitle}>{topic.title}</Text>
                            {topic.description && (
                              <Text style={styles.dbTopicDescription}>{topic.description}</Text>
                            )}
                            <View style={styles.topicMeta}>
                              <View style={[styles.durationBadge, { backgroundColor: colors.backgroundColor }]}>
                                <Clock size={12} color={colors.color} />
                                <Text style={[styles.durationText, { color: colors.color }]}>
                                  {topic.duration || '2 weeks'}
                                </Text>
                              </View>
                              {topic.objectives && topic.objectives.length > 0 && (
                                <TouchableOpacity
                                  style={styles.objectivesToggle}
                                  onPress={() => toggleTopicObjectives(topic.id)}
                                  activeOpacity={0.7}
                                >
                                  <Text style={[styles.objectivesToggleText, { color: colors.color }]}>
                                    {expandedTopicObjectives.has(topic.id) ? 'Hide' : 'View'} objectives
                                  </Text>
                                  <ChevronRight
                                    size={14}
                                    color={colors.color}
                                    style={{ transform: [{ rotate: expandedTopicObjectives.has(topic.id) ? '90deg' : '0deg' }] }}
                                  />
                                </TouchableOpacity>
                              )}
                            </View>
                            {expandedTopicObjectives.has(topic.id) && topic.objectives && topic.objectives.length > 0 && (
                              <View style={styles.objectivesContainer}>
                                <Text style={styles.objectivesTitle}>Learning Objectives</Text>
                                {topic.objectives.map((obj, idx) => (
                                  <View key={idx} style={styles.objectiveItem}>
                                    <View style={[styles.objectiveBullet, { backgroundColor: colors.color }]}>
                                      <Target size={10} color="#FFFFFF" />
                                    </View>
                                    <Text style={styles.objectiveText}>{obj}</Text>
                                  </View>
                                ))}
                              </View>
                            )}
                          </View>
                        </View>
                      </View>
                    ))}
                  </View>
                )}
              </View>
              );
            })
          )}

          {/* Footer */}
          <View style={styles.footer}>
            <Text style={styles.footerText}>
              This syllabus follows the WAEC/WASSCE curriculum guidelines
            </Text>
          </View>
        </View>
      </ScrollView>

      {/* Document Upload Modal */}
      <Modal
        visible={showDocumentModal}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setShowDocumentModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Syllabus Documents</Text>
              <TouchableOpacity
                style={styles.modalCloseButton}
                onPress={() => setShowDocumentModal(false)}
              >
                <X size={24} color="#1A1A1A" />
              </TouchableOpacity>
            </View>

            <View style={styles.modalBody}>
              {/* Upload Area */}
              <TouchableOpacity
                style={[styles.uploadArea, { borderColor: colors.color }]}
                onPress={handleDocumentPick}
                disabled={uploading}
                activeOpacity={0.7}
              >
                {uploading ? (
                  <ActivityIndicator size="large" color={colors.color} />
                ) : (
                  <>
                    <View style={[styles.uploadIconContainer, { backgroundColor: colors.backgroundColor }]}>
                      <Plus size={32} color={colors.color} />
                    </View>
                    <Text style={[styles.uploadTitle, { color: colors.color }]}>
                      Upload Document
                    </Text>
                    <Text style={styles.uploadSubtitle}>
                      PDF, Word, or Text files
                    </Text>
                  </>
                )}
              </TouchableOpacity>

              {/* Documents List in Modal */}
              {documents.length > 0 ? (
                <View style={styles.modalDocumentsList}>
                  <Text style={styles.modalDocumentsTitle}>Uploaded Documents</Text>
                  {documents.map((doc) => {
                    const FileIcon = getFileIcon(doc.mimeType);
                    return (
                      <View key={doc.id} style={styles.modalDocumentItem}>
                        <View style={[styles.modalDocumentIcon, { backgroundColor: colors.backgroundColor }]}>
                          <FileIcon size={20} color={colors.color} />
                        </View>
                        <View style={styles.modalDocumentInfo}>
                          <Text style={styles.modalDocumentName} numberOfLines={1}>{doc.name}</Text>
                          <Text style={styles.modalDocumentMeta}>{formatFileSize(doc.size)}</Text>
                        </View>
                        <View style={styles.modalDocumentActions}>
                          <TouchableOpacity
                            style={styles.modalDocumentAction}
                            onPress={() => handleOpenDocument(doc)}
                          >
                            <ExternalLink size={18} color={colors.color} />
                          </TouchableOpacity>
                          <TouchableOpacity
                            style={styles.modalDocumentAction}
                            onPress={() => handleDeleteDocument(doc.id)}
                          >
                            <Trash2 size={18} color="#C53030" />
                          </TouchableOpacity>
                        </View>
                      </View>
                    );
                  })}
                </View>
              ) : (
                <View style={styles.emptyDocuments}>
                  <FileText size={48} color="#D1D1D6" />
                  <Text style={styles.emptyDocumentsText}>No documents uploaded yet</Text>
                  <Text style={styles.emptyDocumentsSubtext}>
                    Upload syllabus documents, notes, or study materials
                  </Text>
                </View>
              )}
            </View>

            <TouchableOpacity
              style={[styles.modalDoneButton, { backgroundColor: colors.color }]}
              onPress={() => setShowDocumentModal(false)}
            >
              <Text style={styles.modalDoneButtonText}>Done</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: THEME.surface,
  },
  loadingScreen: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  scrollView: {
    flex: 1,
  },
  headerGradient: {
    paddingTop: 12,
    paddingBottom: 32,
  },
  headerPatterns: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    overflow: 'hidden',
  },
  patternCircle1: {
    position: 'absolute',
    width: 180,
    height: 180,
    borderRadius: 90,
    backgroundColor: 'rgba(255,255,255,0.04)',
    top: -60,
    right: -40,
  },
  patternCircle2: {
    position: 'absolute',
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: 'rgba(255,255,255,0.03)',
    bottom: 20,
    left: -30,
  },
  headerNav: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 12,
  },
  backButton: {
    width: 46,
    height: 46,
    borderRadius: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.12)',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
  },
  uploadButton: {
    width: 46,
    height: 46,
    borderRadius: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.12)',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  headerContent: {
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingTop: 16,
  },
  syllabusIconLarge: {
    width: 76,
    height: 76,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.25,
    shadowRadius: 16,
    elevation: 8,
  },
  subjectName: {
    fontSize: 26,
    fontWeight: '800',
    color: '#FFFFFF',
    textAlign: 'center',
    marginBottom: 6,
    letterSpacing: -0.5,
  },
  syllabusSubtitle: {
    fontSize: 15,
    color: 'rgba(255, 255, 255, 0.75)',
    marginBottom: 24,
  },
  statsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 20,
    paddingVertical: 18,
    paddingHorizontal: 20,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
  },
  statBox: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    justifyContent: 'center',
    gap: 10,
  },
  statIconBg: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: 'rgba(255,255,255,0.15)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  statNumber: {
    fontSize: 18,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  statLabel: {
    fontSize: 11,
    color: 'rgba(255, 255, 255, 0.6)',
  },
  statDivider: {
    width: 1,
    height: 36,
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    marginHorizontal: 8,
  },
  contentContainer: {
    backgroundColor: THEME.surface,
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    marginTop: -24,
    paddingTop: 28,
    paddingHorizontal: 20,
    minHeight: 400,
  },
  infoCard: {
    flexDirection: 'row',
    borderRadius: 18,
    padding: 18,
    marginBottom: 24,
    alignItems: 'flex-start',
    backgroundColor: '#E8F5E9',
  },
  infoCardIcon: {
    width: 42,
    height: 42,
    borderRadius: 12,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 14,
  },
  infoCardContent: {
    flex: 1,
  },
  infoCardTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: THEME.textPrimary,
    marginBottom: 4,
  },
  infoCardText: {
    fontSize: 13,
    color: THEME.textSecondary,
    lineHeight: 19,
  },
  yearSection: {
    marginBottom: 16,
  },
  yearHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 18,
    shadowColor: THEME.slate,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 4,
  },
  yearIconContainer: {
    width: 52,
    height: 52,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 14,
  },
  yearInfo: {
    flex: 1,
  },
  yearName: {
    fontSize: 18,
    fontWeight: '700',
    color: THEME.textPrimary,
    marginBottom: 2,
  },
  yearMeta: {
    fontSize: 13,
    color: '#8E8E93',
  },
  termsContainer: {
    marginTop: 12,
    marginLeft: 24,
  },
  termCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 2,
  },
  termHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  termIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  termInfo: {
    flex: 1,
  },
  termName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1A1A1A',
    marginBottom: 2,
  },
  termDescription: {
    fontSize: 13,
    color: '#8E8E93',
    marginBottom: 6,
  },
  termMeta: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  termMetaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  termMetaText: {
    fontSize: 12,
    color: '#8E8E93',
  },
  progressContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 12,
    gap: 10,
  },
  progressBar: {
    flex: 1,
    height: 6,
    backgroundColor: '#F2F2F7',
    borderRadius: 3,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 3,
  },
  progressText: {
    fontSize: 12,
    color: '#8E8E93',
    fontWeight: '500',
  },
  topicsContainer: {
    marginTop: 16,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#F2F2F7',
  },
  topicItem: {
    marginBottom: 16,
  },
  topicItemBorder: {
    paddingBottom: 16,
  },
  topicHeader: {
    flexDirection: 'row',
  },
  topicNumberContainer: {
    alignItems: 'center',
    marginRight: 14,
  },
  topicNumber: {
    width: 28,
    height: 28,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
  },
  topicNumberText: {
    fontSize: 13,
    fontWeight: '700',
  },
  topicLine: {
    width: 2,
    flex: 1,
    marginTop: 6,
    borderRadius: 1,
  },
  topicContent: {
    flex: 1,
  },
  topicTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: '#1A1A1A',
    marginBottom: 4,
  },
  topicDescription: {
    fontSize: 13,
    color: '#666666',
    lineHeight: 19,
    marginBottom: 10,
  },
  topicMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  durationBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
    gap: 5,
  },
  durationText: {
    fontSize: 12,
    fontWeight: '600',
  },
  objectivesToggle: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  objectivesToggleText: {
    fontSize: 13,
    fontWeight: '500',
  },
  objectivesContainer: {
    backgroundColor: '#F8F9FA',
    borderRadius: 12,
    padding: 14,
    marginTop: 12,
    marginLeft: 42,
  },
  objectivesTitle: {
    fontSize: 13,
    fontWeight: '600',
    color: '#1A1A1A',
    marginBottom: 10,
  },
  objectiveItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  objectiveBullet: {
    width: 18,
    height: 18,
    borderRadius: 9,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
    marginTop: 1,
  },
  objectiveText: {
    flex: 1,
    fontSize: 13,
    color: '#666666',
    lineHeight: 19,
  },
  footer: {
    paddingVertical: 32,
    alignItems: 'center',
  },
  footerText: {
    fontSize: 13,
    color: '#8E8E93',
    textAlign: 'center',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingTop: 80,
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    fontWeight: '600',
  },
  // Documents section styles
  documentsSection: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    marginBottom: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 3,
  },
  documentsSectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  documentsSectionTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  documentsSectionTitle: {
    fontSize: 16,
    fontWeight: '700',
  },
  documentsSectionCount: {
    fontSize: 13,
    color: '#8E8E93',
  },
  documentItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F2F2F7',
  },
  documentIconContainer: {
    width: 44,
    height: 44,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  documentInfo: {
    flex: 1,
  },
  documentName: {
    fontSize: 15,
    fontWeight: '600',
    color: '#1A1A1A',
    marginBottom: 2,
  },
  documentMeta: {
    fontSize: 12,
    color: '#8E8E93',
  },
  documentDeleteButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#FFEBEE',
    justifyContent: 'center',
    alignItems: 'center',
  },
  // Modal styles
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingTop: 20,
    paddingHorizontal: 20,
    paddingBottom: 34,
    maxHeight: '85%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#1A1A1A',
  },
  modalCloseButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#F2F2F7',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalBody: {
    flex: 1,
  },
  uploadArea: {
    borderWidth: 2,
    borderStyle: 'dashed',
    borderRadius: 16,
    padding: 32,
    alignItems: 'center',
    marginBottom: 24,
  },
  uploadIconContainer: {
    width: 64,
    height: 64,
    borderRadius: 32,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  uploadTitle: {
    fontSize: 17,
    fontWeight: '600',
    marginBottom: 4,
  },
  uploadSubtitle: {
    fontSize: 14,
    color: '#8E8E93',
  },
  modalDocumentsList: {
    flex: 1,
  },
  modalDocumentsTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: '#1A1A1A',
    marginBottom: 12,
  },
  modalDocumentItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8F9FA',
    borderRadius: 12,
    padding: 12,
    marginBottom: 10,
  },
  modalDocumentIcon: {
    width: 40,
    height: 40,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  modalDocumentInfo: {
    flex: 1,
  },
  modalDocumentName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1A1A1A',
    marginBottom: 2,
  },
  modalDocumentMeta: {
    fontSize: 12,
    color: '#8E8E93',
  },
  modalDocumentActions: {
    flexDirection: 'row',
    gap: 8,
  },
  modalDocumentAction: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyDocuments: {
    alignItems: 'center',
    paddingVertical: 32,
  },
  emptyDocumentsText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#8E8E93',
    marginTop: 16,
    marginBottom: 4,
  },
  emptyDocumentsSubtext: {
    fontSize: 14,
    color: '#C7C7CC',
    textAlign: 'center',
  },
  modalDoneButton: {
    borderRadius: 14,
    paddingVertical: 16,
    alignItems: 'center',
    marginTop: 16,
  },
  modalDoneButtonText: {
    fontSize: 17,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  // Header right buttons container
  headerRightButtons: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  adminButton: {
    width: 46,
    height: 46,
    borderRadius: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.12)',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
  },
  // Edit icon button
  editIconButton: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: 'rgba(34, 89, 45, 0.08)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 8,
  },
  // Add item buttons
  addItemButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 16,
    marginTop: 12,
    gap: 8,
  },
  addItemText: {
    fontSize: 14,
    fontWeight: '600',
  },
  addYearButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderStyle: 'dashed',
    borderRadius: 16,
    paddingVertical: 16,
    paddingHorizontal: 20,
    marginHorizontal: 20,
    marginVertical: 16,
    gap: 10,
  },
  addYearText: {
    fontSize: 16,
    fontWeight: '600',
  },
  // Database syllabus styles
  dbTermHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 16,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    marginBottom: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 1,
  },
  termIconWrap: {
    width: 40,
    height: 40,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  termTitleWrap: {
    flex: 1,
  },
  termName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1A1A1A',
    marginBottom: 2,
  },
  termDescription: {
    fontSize: 13,
    color: '#6B7280',
  },
  dbTopicsContainer: {
    paddingLeft: 20,
    paddingTop: 8,
    paddingBottom: 8,
  },
  dbTopicItem: {
    marginBottom: 12,
  },
  dbTopicRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  topicDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginTop: 6,
    marginRight: 12,
  },
  dbTopicContent: {
    flex: 1,
  },
  dbTopicTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: '#1A1A1A',
    marginBottom: 4,
  },
  dbTopicDescription: {
    fontSize: 13,
    color: '#6B7280',
    marginBottom: 8,
  },
  dbObjectives: {
    marginTop: 10,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
  },
  dbObjectivesTitle: {
    fontSize: 12,
    fontWeight: '600',
    color: '#4B5563',
    marginBottom: 6,
  },
  dbObjectiveItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 4,
    gap: 6,
  },
  dbObjectiveText: {
    fontSize: 12,
    color: '#6B7280',
    flex: 1,
  },
});
