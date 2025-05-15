# CarCarpool AWS Free Tier Deployment Guide

We choose to deploy using AWS services. The following are the detailed deployment documents and configuration information.
The following steps are all deployment examples of this project. For actual deployment, other paths, services, etc. can be selected.
View the sample deployment from this link: http://carcargo-frontend.s3-website.eu-north-1.amazonaws.com/

## 1. Prerequisites

### 1.1 AWS Account Setup
1. Register an AWS account (if you don't have one)
2. Install AWS CLI
3. Configure AWS credentials:
```bash
aws configure
```
Enter your information:
- AWS Access Key ID
- AWS Secret Access Key
- Default region (e.g., ap-southeast-1)
- Default output format (json)

### 1.2 Project Preparation
1. Ensure the integrity of the code
2. Configure all environment variables (Modify the route in the env file. Information such as the domain name can be obtained from the following steps)
3. Install all project dependencies

## 2. Database Deployment (MongoDB Atlas)

### 2.1 Using MongoDB Atlas
1. Register a MongoDB Atlas account
2. Create a new cluster (e.g., M0 Free Tier)
   - Provider: AWS
   - Region: ap-southeast-2 (Sydney)
   - Cluster Tier: M0
   - Cluster Name: [Your custom name]

3. Configure network access (IP whitelist)
   Obtain the IP address of the back-end server
   Sample steps:  
      ```bash
      # Get public IP from EC2 instance
      curl ifconfig.me
      ```
   Configure the server information for MongoDB
   Sample steps:
      - Log in to MongoDB Atlas
      - Navigate to "Network Access"
      - Click "ADD IP ADDRESS"
      - Enter EC2 instance IP
      - Add description (e.g., "EC2 Instance")
      - Click "Confirm"

4. Create database user
   Sample steps:
      - Navigate to "Database Access"
      - Click "ADD NEW DATABASE USER"
      - Select authentication method (Password recommended)
      - Set username and password
      - Set permissions ("Read and write to any database" recommended)
      - Click "Add User"

5. Get connection string
   Sample steps:
      - Click "Connect" button
      - Select "Connect your application"
      - Copy connection string
      - Replace `<password>` with your database user password
      - Save to environment variables

### 2.2 Update Environment Variables
On your server:
```bash
MONGODB_URI=your_mongodb_connection_string
```

## 3. Backend Deployment (EC2)

### 3.1 Create EC2 Instance
Configuration:
   - Amazon Linux 2023
   - t3.micro (Free Tier, 750 hours/month)
   - Security Group: Create new
     * Allow SSH (for server access)
     * Allow HTTPS (secure web access)
     * Allow HTTP (web access)
   - Create and download key pair

### 3.2 Connect to Server
Windows connection:
1. Place .pem file in secure location (e.g., `C:\Users\your_username\.ssh\`)
2. Right-click .pem -> Properties -> Security -> Advanced
3. Disable inheritance, remove all permissions
4. Add your user account with "Read" permission only
5. Connect using PowerShell:
   ```powershell
   ssh -i "C:\Users\your_username\.ssh\your_key.pem" ec2-user@your_EC2_public_IP
   ```

### 3.3 Install Required Software
```bash
# Update system
sudo yum update -y
sudo yum install git -y

# Install Node.js v18.20.8
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.39.0/install.sh | bash
source ~/.bashrc
nvm install 22.12.0

# Install PM2
npm install -g pm2

# Install Nginx
sudo yum install nginx -y
```

### 3.4 Deploy Backend Code
```bash
# Create project directory
mkdir -p /home/ec2-user/carcarpool
cd /home/ec2-user/carcarpool

# Clone repository (using either SSH or PAT)
git clone git@github.com:UOA-CS732-S1-2025/group-project-ornate-ostriches.git .

# Install dependencies
cd server
npm install

# Start application
pm2 start src/app.js --name "carcarpool-backend"
pm2 save
pm2 startup
```

### 3.5 Configure Nginx
```nginx
server {
    listen 80;
    server_name your_domain_or_IP;

    location / {
        proxy_pass http://localhost:5001;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

## 4. Frontend Deployment (S3)

### 4.1 Create S3 Bucket
1. Create new bucket
2. Enable static website hosting
3. Set bucket policy for public access

### 4.2 Build and Deploy
```bash
cd client
npm install
npm run build
aws s3 sync build/ s3://your_bucket_name
```

## 5. Post-Deployment Checklist

- [ ] Database connection working
- [ ] Backend API accessible
- [ ] Frontend loading correctly
- [ ] SSL certificates configured
- [ ] Monitoring active
- [ ] Backups configured

## Key Information

- **Node.js**: v18.20.8
- **MongoDB Atlas** (Cloud-hosted): v8.0.9
- **Project Repository**: `group-project-ornate-ostriches`
- **Frontend (S3 static hosting)**: http://carcargo-frontend.s3-website.eu-north-1.amazonaws.com/
- **Backend API (EC2-hosted)**: http://13.51.157.217:3000

 