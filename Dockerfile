# 1. Use the official Node.js runtime environment
FROM node:20-alpine

# 2. Set the working directory inside the cloud container
WORKDIR /app

# 3. Copy root package files and install backend dependencies
COPY package*.json ./
RUN npm install

# 4. Copy the entire repository (includes frontend/, model/, and server.js)
COPY . .

# 5. Expose the dynamic port PrimeCloud expects
EXPOSE 8080

# 6. Start your Node.js backend server directly
CMD ["node", "server.js"]
