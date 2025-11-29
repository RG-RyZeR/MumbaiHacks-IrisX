# Chat UI Application

This project is a chat application that provides a user interface for real-time messaging. It consists of a client-side React application and a server-side Node.js application.

## Project Structure

```
chat-ui-app
├── client          # Client-side application
│   ├── src        # Source files for the React app
│   ├── package.json
│   └── tsconfig.json
├── server          # Server-side application
│   ├── src        # Source files for the Node.js server
│   ├── package.json
│   └── tsconfig.json
├── shared          # Shared types between client and server
│   └── types
├── package.json    # Root package.json for overall project
├── tsconfig.json   # Root TypeScript configuration
├── .env.example     # Example environment variables
└── README.md       # Project documentation
```

## Getting Started

### Prerequisites

- Node.js (version 14 or higher)
- npm (Node package manager)

### Installation

1. Clone the repository:

   ```
   git clone <repository-url>
   cd chat-ui-app
   ```

2. Install dependencies for the client:

   ```
   cd client
   npm install
   ```

3. Install dependencies for the server:

   ```
   cd server
   npm install
   ```

### Running the Application

1. Start the server:

   ```
   cd server
   npm start
   ```

2. Start the client:

   ```
   cd client
   npm start
   ```

### Usage

- Navigate to `http://localhost:3000` in your web browser to access the chat application.
- You can send and receive messages in real-time.

### Contributing

Contributions are welcome! Please open an issue or submit a pull request for any improvements or bug fixes.

### License

This project is licensed under the MIT License. See the LICENSE file for details.