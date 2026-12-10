import 'dotenv/config'
import { initDatabase } from './database/init.js';
import db from './database/index.js'


// initDatabase(); 

db.prepare('DELETE FROM creative_runs where id=1796907508395').run();
db.prepare('DELETE FROM agent_logs where run_id=1796907508395').run();
db.prepare('DELETE FROM sqlite_sequence where seq=18').run();
console.log('已改名')


