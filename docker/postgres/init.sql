CREATE TABLE tasks (
    id SERIAL PRIMARY KEY,
    title VARCHAR(100) NOT NULL,
    status VARCHAR(30) NOT NULL,
    priority VARCHAR(20) NOT NULL
);

INSERT INTO tasks (title, status, priority) VALUES
('Fix login grid pagination', 'In Progress', 'High'),
('Automate ComboBox selector', 'Open', 'Medium');
