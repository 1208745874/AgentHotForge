import 'dotenv/config'
import { initDatabase } from '../database/init.js';
import db from '../database/index.js'


// initDatabase(); 

db.prepare('DROP TABLE anime').run();
db.prepare('DROP TABLE article').run();
console.log('已改名')


