const net = require('net');
const chalk = require('chalk');

const PORT = 2323;

const server = net.createServer((socket) => {
  console.log(chalk.green(`Client connected: ${socket.remoteAddress}:${socket.remotePort}`));

  // Basic Telnet Negotiation (Do nothing for now, just accept raw text)
  // In a real TN3270, there's a lot of binary negotiation. 
  // For this mock, we'll assume the client is just sending text for now, 
  // or we might need to handle some IAC (Interpret As Command) bytes if the library sends them.

  socket.write('Welcome to MOCK MAINFRAME SYSTEM\r\n');
  socket.write('--------------------------------\r\n');
  socket.write('ENTER COMMAND: ');

  socket.on('data', (data) => {
    const input = data.toString().trim();
    console.log(chalk.blue(`Received: ${input}`));

    if (input === 'LOGIN') {
      socket.write('\r\nENTER USERNAME: ');
    } else if (input === 'ADMIN') {
      socket.write('\r\nENTER PASSWORD: ');
    } else if (input === 'PASSWORD123') {
      socket.write('\r\nACCESS GRANTED.\r\n');
      socket.write('MAIN MENU:\r\n');
      socket.write('1. ACCOUNTS\r\n');
      socket.write('2. SETTINGS\r\n');
      socket.write('SELECT OPTION: ');
    } else if (input === '1') {
      socket.write('\r\nACCOUNT LIST:\r\n');
      socket.write('1001 - JOHN DOE\r\n');
      socket.write('1002 - JANE SMITH\r\n');
      socket.write('PRESS ENTER TO RETURN\r\n');
    } else {
      socket.write(`\r\nUNKNOWN COMMAND: ${input}\r\n`);
      socket.write('ENTER COMMAND: ');
    }
  });

  socket.on('end', () => {
    console.log(chalk.yellow('Client disconnected'));
  });

  socket.on('error', (err) => {
    console.error(chalk.red('Socket error:'), err);
  });
});

server.listen(PORT, () => {
  console.log(chalk.cyan(`Mock Mainframe Server listening on port ${PORT}`));
});
