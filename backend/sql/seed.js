const fs = require('fs');
const path = require('path');
const mysql = require('mysql2/promise');
const bcrypt = require('bcrypt');

// Load .env from the backend root folder reliably
require('dotenv').config({ path: path.resolve(__dirname, '../.env') });

async function seedDatabase() {
    let connection;
    try {
        // 1. Connect without specifying database first so we can create worktrack_db
        connection = await mysql.createConnection({
            host: process.env.DB_HOST || 'localhost',
            user: process.env.DB_USER || 'root',
            password: process.env.DB_PASSWORD || '',
            multipleStatements: true
        });

        console.log('Connected to MySQL server...');

        // 2. Read and run schema.sql to create database and tables
        const schemaSql = fs.readFileSync(path.resolve(__dirname, 'schema.sql'), 'utf8');
        await connection.query(schemaSql);
        console.log('Database and tables created from schema.sql...');

        // 3. Hash passwords (10 salt rounds)
        const adminPassword = await bcrypt.hash('admin123', 10);
        const empPassword = await bcrypt.hash('emp123', 10);

        // 4. Insert sample users
        const [userResult] = await connection.query(
            `INSERT INTO users (name, email, password, role) VALUES 
            (?, ?, ?, ?),
            (?, ?, ?, ?),
            (?, ?, ?, ?)`,
            [
                'Admin User', 'admin@worktrack.com', adminPassword, 'admin',
                'Aarav Sharma', 'aarav@worktrack.com', empPassword, 'employee',
                'Priya Patel', 'priya@worktrack.com', empPassword, 'employee'
            ]
        );

        const aaravId = userResult.insertId + 1;
        const priyaId = userResult.insertId + 2;

        // 5. Insert sample tasks
        await connection.query(
            `INSERT INTO tasks (title, description, assigned_to, due_date, priority, status) VALUES 
            (?, ?, ?, ?, ?, ?),
            (?, ?, ?, ?, ?, ?),
            (?, ?, ?, ?, ?, ?),
            (?, ?, ?, ?, ?, ?)`,
            [
                'Set up project repository', 'Initialize Git repo, branch rules, and README documentation.', aaravId, '2026-12-18', 'High', 'Completed',
                'Design database schema', 'Create ER diagram and MySQL tables for users and tasks.', aaravId, '2026-12-20', 'High', 'In Progress',
                'Build login UI screen', 'Create responsive login form with validation and error messages.', priyaId, '2026-12-22', 'Medium', 'Pending',
                'Write API unit tests', 'Test authentication and task endpoints using Postman.', priyaId, '2026-12-25', 'Low', 'Pending'
            ]
        );

        console.log('Seed data inserted successfully!');
        console.log('-----------------------------------------');
        console.log('Admin Login:    admin@worktrack.com / admin123');
        console.log('Employee Login: aarav@worktrack.com / emp123');
        console.log('Employee Login: priya@worktrack.com / emp123');
        console.log('-----------------------------------------');

    } catch (error) {
        console.error('Error seeding database:', error.message);
    } finally {
        if (connection) await connection.end();
    }
}

seedDatabase();