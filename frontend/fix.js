const fs = require('fs');
let content = fs.readFileSync('src/pages/MyWorkouts.jsx', 'utf8');

// The faulty string is: 
// {planData?.workout_plan?.title || \`Otimização: \${meta.goals || 'Saúde Geral'}\`}
// We want it to be:
// {planData?.workout_plan?.title || `Otimização: ${meta.goals || 'Saúde Geral'}`}

content = content.replace(/\\`/g, '`');
content = content.replace(/\\\$/g, '$');

fs.writeFileSync('src/pages/MyWorkouts.jsx', content);
