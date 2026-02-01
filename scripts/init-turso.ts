import { createClient } from '@libsql/client'

const client = createClient({
  url: process.env.TURSO_DATABASE_URL!,
  authToken: process.env.TURSO_AUTH_TOKEN!,
})

async function main() {
  console.log('Initializing Turso database...')

  // Create User table
  await client.execute(`
    CREATE TABLE IF NOT EXISTS User (
      id TEXT PRIMARY KEY,
      email TEXT UNIQUE NOT NULL,
      passwordHash TEXT NOT NULL,
      name TEXT,
      createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
      updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `)
  console.log('✓ User table created')

  // Create Entry table
  await client.execute(`
    CREATE TABLE IF NOT EXISTS Entry (
      id TEXT PRIMARY KEY,
      userId TEXT NOT NULL,
      prompt TEXT NOT NULL,
      content TEXT NOT NULL,
      mood INTEGER NOT NULL,
      topics TEXT NOT NULL,
      createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
      updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (userId) REFERENCES User(id) ON DELETE CASCADE
    )
  `)
  await client.execute(`CREATE INDEX IF NOT EXISTS Entry_userId_createdAt_idx ON Entry(userId, createdAt)`)
  console.log('✓ Entry table created')

  // Create SharedPrompt table
  await client.execute(`
    CREATE TABLE IF NOT EXISTS SharedPrompt (
      id TEXT PRIMARY KEY,
      userId TEXT NOT NULL,
      uniqueCode TEXT UNIQUE NOT NULL,
      prompt TEXT NOT NULL,
      partnerResponse TEXT,
      respondedAt DATETIME,
      createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
      expiresAt DATETIME NOT NULL,
      FOREIGN KEY (userId) REFERENCES User(id) ON DELETE CASCADE
    )
  `)
  await client.execute(`CREATE INDEX IF NOT EXISTS SharedPrompt_uniqueCode_idx ON SharedPrompt(uniqueCode)`)
  console.log('✓ SharedPrompt table created')

  // Create ConversationPrep table
  await client.execute(`
    CREATE TABLE IF NOT EXISTS ConversationPrep (
      id TEXT PRIMARY KEY,
      userId TEXT NOT NULL,
      templateId TEXT NOT NULL,
      customizations TEXT NOT NULL,
      notes TEXT,
      createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
      updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (userId) REFERENCES User(id) ON DELETE CASCADE
    )
  `)
  console.log('✓ ConversationPrep table created')

  console.log('\n✅ Database initialized successfully!')
}

main().catch(console.error)
