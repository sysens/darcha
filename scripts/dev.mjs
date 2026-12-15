// API va webni bitta terminalda ishga tushiradi; biri to'xtasa, ikkinchisi ham to'xtaydi.
import { spawn } from 'node:child_process';

const run = (ws) => spawn('npm', ['run', 'dev', '-w', ws], { stdio: 'inherit', shell: true });
const children = [run('api'), run('web')];
const stop = () => children.forEach((c) => c.kill());
children.forEach((c) => c.on('exit', (code) => { stop(); process.exitCode ??= code ?? 0; }));
process.on('SIGINT', stop);
