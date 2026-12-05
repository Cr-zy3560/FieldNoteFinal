# 1. Use an official Node.js runtime as the base image
FROM node:20-alpine

# 2. Set the working directory inside the container
WORKDIR /app

# 3. Copy root package files and install dependencies
COPY package*.json ./
RUN npm install

# 4. Copy the frontend folder, install its dependencies, and build it
COPY frontend ./frontend
RUN cd frontend && npm install && npm run build

# 5. Copy the rest of your server code (including server.js and model)
COPY . .

# 6. Expose the dynamic port PrimeCloud expects
EXPOSE 8080

# 7. Start your backend server
CMD ["npm", "start"]
