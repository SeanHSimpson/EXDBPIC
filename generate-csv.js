import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const exercisesDir = path.join(__dirname, 'exercises');

// Read all JSON files
const files = fs.readdirSync(exercisesDir).filter(file => file.endsWith('.json'));

const exercises = files.map(file => {
  const filePath = path.join(exercisesDir, file);
  const data = JSON.parse(fs.readFileSync(filePath, 'utf-8'));

  const isBodyweight = data.equipment && data.equipment === 'body only';

  // Map equipment types to user-friendly names
  const equipmentMap = {
    'body only': 'None',
    'barbell': 'Barbell',
    'dumbbell': 'Dumbbell',
    'machine': 'Machine',
    'cable': 'Cable Machine',
    'kettlebell': 'Kettlebell',
    'medicine ball': 'Medicine Ball',
    'resistance band': 'Resistance Band',
    'e-z bar': 'EZ-Bar',
    'trap bar': 'Trap Bar',
    'medicine ball throw': 'Medicine Ball',
    'bands': 'Resistance Band',
    'olympic barbell': 'Olympic Barbell',
    'sled machine': 'Sled Machine',
    'suspension handles': 'Suspension Handles',
    'foam roller': 'Foam Roller',
    'balance board': 'Balance Board',
    'bosu ball': 'BOSU Ball',
    'treadmill': 'Treadmill',
    'stationary bike': 'Stationary Bike',
    'rowing machine': 'Rowing Machine',
    'jump rope': 'Jump Rope',
    'plyo box': 'Plyo Box',
    'landmine': 'Landmine',
    'hex bar': 'Hex Bar',
    'v-bar': 'V-Bar',
    'smith machine': 'Smith Machine',
    'cable crossover': 'Cable Machine',
    'assisted machine': 'Machine',
    'weighted vest': 'Weighted Vest',
    'medicine weight plate': 'Weight Plate',
    'target pull up bar': 'Pull-Up Bar',
    'pull-up bar': 'Pull-Up Bar',
    'inverted rows': 'Pull-Up Bar',
  };

  const equipment = (data.equipment && equipmentMap[data.equipment.toLowerCase()]) || capitalize(data.equipment || 'Unknown');

  // Map force to type (push/pull/core/etc)
  const typeMap = {
    'push': 'Push',
    'pull': 'Pull',
    'static': 'Isometric'
  };

  const type = typeMap[data.force] || capitalize(data.force);

  // Join primary and secondary muscles
  const primaryMuscles = Array.isArray(data.primaryMuscles)
    ? data.primaryMuscles.map(m => capitalize(m)).join('; ')
    : '';

  const secondaryMuscles = Array.isArray(data.secondaryMuscles)
    ? data.secondaryMuscles.map(m => capitalize(m)).join('; ')
    : '';

  const mechanic = data.mechanic ? capitalize(data.mechanic) : '';
  const level = data.level ? capitalize(data.level) : '';
  const category = data.category ? capitalize(data.category) : '';

  return {
    'Exercise Name': data.name,
    'Bodyweight': isBodyweight ? 'Yes' : 'No',
    'Experience Level': level,
    'Equipment': equipment,
    'Type': type,
    'Primary Muscles': primaryMuscles,
    'Secondary Muscles': secondaryMuscles,
    'Movement Type': mechanic,
    'Category': category
  };
});

// Sort by name
exercises.sort((a, b) => a['Exercise Name'].localeCompare(b['Exercise Name']));

// Build CSV manually
const headers = [
  'Exercise Name',
  'Bodyweight',
  'Experience Level',
  'Equipment',
  'Type',
  'Primary Muscles',
  'Secondary Muscles',
  'Movement Type',
  'Category'
];

const csvLines = [headers.join(',')];

exercises.forEach(ex => {
  const row = [
    escapeCsv(ex['Exercise Name']),
    escapeCsv(ex['Bodyweight']),
    escapeCsv(ex['Experience Level']),
    escapeCsv(ex['Equipment']),
    escapeCsv(ex['Type']),
    escapeCsv(ex['Primary Muscles']),
    escapeCsv(ex['Secondary Muscles']),
    escapeCsv(ex['Movement Type']),
    escapeCsv(ex['Category'])
  ];
  csvLines.push(row.join(','));
});

const csv = csvLines.join('\n');

fs.writeFileSync(path.join(__dirname, 'exercises.csv'), csv, 'utf-8');
console.log(`✓ CSV generated: exercises.csv (${exercises.length} exercises)`);

function escapeCsv(str) {
  if (typeof str !== 'string') {
    str = String(str);
  }
  if (str.includes(',') || str.includes('"') || str.includes('\n')) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

function capitalize(str) {
  if (!str) return '';
  return str.split(' ').map(word =>
    word.charAt(0).toUpperCase() + word.slice(1).toLowerCase()
  ).join(' ');
}
