# QuestWealth MongoDB Setup Guide

## Prerequisites

- MongoDB Atlas account (free tier available)
- Next.js 16+ project
- Node.js 18+

## Step 1: Create MongoDB Atlas Cluster

1. Go to [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
2. Create a free account or log in
3. Create a new project (or use existing)
4. Create a Cluster:
   - Choose "M0 Sandbox" (free tier)
   - Select your preferred region
   - Wait for cluster creation (5-10 minutes)

## Step 2: Create Database User

1. In MongoDB Atlas, go to "Database Access"
2. Click "Add New Database User"
3. Create username and password
   - Username: `questwealth` (example)
   - Password: Generate a strong password
   - Click "Add User"

## Step 3: Get Connection String

1. Go to "Database" section
2. Click "Connect" button on your cluster
3. Choose "Drivers"
4. Select "Node.js" and version "5.9 or later"
5. Copy the connection string
   - Replace `<password>` with your database user password
   - Replace `<username>` with your database user username

Example:
```
mongodb+srv://questwealth:your-password@cluster0.xxxxx.mongodb.net/?retryWrites=true&w=majority
```

## Step 4: Configure Environment Variables

1. In your v0 project, go to **Vars** section
2. Add new environment variable:
   - Name: `MONGODB_URI`
   - Value: Your connection string from Step 3
   - Click "Save"

## Step 5: Verify Connection

Run the health check:
```bash
curl http://localhost:3000/api/health
```

Expected response:
```json
{
  "status": "healthy",
  "database": "connected",
  "timestamp": "2025-01-01T12:00:00.000Z"
}
```

## Database Schema

QuestWealth uses the following collections:

### users
```javascript
{
  _id: ObjectId,
  email: String,
  username: String,
  level: Number,
  experience: Number,
  gold: Number,
  health: Number,
  maxHealth: Number,
  avatarClass: String,
  createdAt: Date,
  updatedAt: Date
}
```

### transactions
```javascript
{
  _id: ObjectId,
  userId: String,
  amount: Number,
  category: String,
  description: String,
  merchant: String,
  type: "expense" | "income",
  createdAt: Date,
  updatedAt: Date
}
```

### quests
```javascript
{
  _id: ObjectId,
  userId: String,
  title: String,
  description: String,
  type: "daily" | "weekly" | "epic",
  status: "active" | "completed" | "failed",
  reward: { gold: Number, experience: Number },
  dueDate: Date,
  createdAt: Date,
  completedAt: Date (optional)
}
```

### boss_battles
```javascript
{
  _id: ObjectId,
  userId: String,
  bossName: String,
  health: Number,
  maxHealth: Number,
  status: "active" | "defeated" | "failed",
  potions: Number,
  createdAt: Date,
  completedAt: Date (optional)
}
```

### guilds
```javascript
{
  _id: ObjectId,
  name: String,
  description: String,
  leader: String,
  members: [String],
  goal: String,
  totalSavings: Number,
  createdAt: Date
}
```

### oracle_messages
```javascript
{
  _id: ObjectId,
  userId: String,
  content: String,
  isUser: Boolean,
  timestamp: Date
}
```

## API Endpoints

### Users
- `GET /api/users?id=userId` - Get user by ID
- `POST /api/users` - Create new user
- `PUT /api/users?id=userId` - Update user
- `POST /api/users/onboard` - Onboard new user with form

### Transactions
- `GET /api/transactions?userId=userId&limit=10` - Get user transactions
- `POST /api/transactions` - Add new transaction
- `DELETE /api/transactions?id=transactionId` - Delete transaction

### Quests
- `GET /api/quests?userId=userId&status=active` - Get user quests
- `POST /api/quests` - Create new quest
- `PUT /api/quests?id=questId` - Update quest status

### Boss Battles
- `GET /api/boss-battles?userId=userId` - Get user battles
- `POST /api/boss-battles` - Start new battle
- `PUT /api/boss-battles?id=battleId` - Update battle

### Guilds
- `GET /api/guilds?userId=userId` - Get user's guilds
- `POST /api/guilds` - Create new guild
- `PUT /api/guilds?id=guildId` - Update guild

### Oracle
- `GET /api/oracle?userId=userId&limit=20` - Get oracle messages
- `POST /api/oracle` - Send oracle message

### Health
- `GET /api/health` - Check database connection

## Troubleshooting

### Connection Failed
- Verify MongoDB Atlas IP whitelist (allow 0.0.0.0/0 for development)
- Check username/password in connection string
- Ensure MONGODB_URI is set in environment variables

### Indexes Not Created
- Indexes are created automatically on first API call
- Check MongoDB Atlas dashboard to verify index creation

### No Data Appearing
- Use MongoDB Atlas UI to verify collections exist
- Check browser console for API errors
- Verify user ID is correctly stored in localStorage

## Security Notes

For production:
1. Use strong database passwords
2. Implement IP whitelist in MongoDB Atlas
3. Use read-only users for specific operations
4. Enable encryption at rest
5. Regular backups

## Support

For MongoDB issues: [MongoDB Support](https://support.mongodb.com)
For QuestWealth issues: Check v0 documentation
