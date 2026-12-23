# Project Specification: Ext JS 3.4 + Spring Boot + PostgreSQL Demo App

## Objective
Create a single-repo, full-stack CRUD web application using **Ext JS 3.4.1.1**, **Spring Boot (Java 17+)**, and **PostgreSQL**. The frontend must be served directly from Spring Boot's static resources folder to avoid CORS issues. This app will serve as a UI test automation target featuring an `Ext.grid.GridPanel`, a modal `Ext.Window`, an `Ext.form.FormPanel`, and `Ext.form.ComboBox` controls.

---

## 1. Database Setup (PostgreSQL)
Create a PostgreSQL database named `extjs_demo` and initialize the `tasks` table:

```sql
CREATE DATABASE extjs_demo;

\c extjs_demo

CREATE TABLE tasks (
    id SERIAL PRIMARY KEY,
    title VARCHAR(100) NOT NULL,
    status VARCHAR(30) NOT NULL,
    priority VARCHAR(20) NOT NULL
);

INSERT INTO tasks (title, status, priority) VALUES
('Fix login grid pagination', 'In Progress', 'High'),
('Automate ComboBox selector', 'Open', 'Medium');
```

---

## 2. Spring Boot Project Configuration
Generate a Maven or Gradle Spring Boot project (Java 17+) with the following dependencies:
* `spring-boot-starter-web`
* `spring-boot-starter-data-jpa`
* `postgresql` (runtime driver)

### `src/main/resources/application.properties`
```properties
spring.datasource.url=jdbc:postgresql://localhost:5432/extjs_demo
spring.datasource.username=postgres
spring.datasource.password=your_password
spring.jpa.hibernate.ddl-auto=update
```

---

## 3. Backend Implementation (Java)
Ext JS 3.4's `Ext.data.JsonStore` expects JSON payloads wrapped in an object containing `success`, `total`, and `data` root keys rather than raw JSON arrays.

### `Task.java` (Entity)
```java
package com.example.extjsdemo.model;

import jakarta.persistence.*;

@Entity
@Table(name = "tasks")
public class Task {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String title;
    private String status;
    private String priority;

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }

    public String getPriority() { return priority; }
    public void setPriority(String priority) { this.priority = priority; }
}
```

### `TaskRepository.java`
```java
package com.example.extjsdemo.repository;

import com.example.extjsdemo.model.Task;
import org.springframework.data.jpa.repository.JpaRepository;

public interface TaskRepository extends JpaRepository<Task, Long> {}
```

### `TaskController.java`
```java
package com.example.extjsdemo.controller;

import com.example.extjsdemo.model.Task;
import com.example.extjsdemo.repository.TaskRepository;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/tasks")
public class TaskController {

    private final TaskRepository repo;

    public TaskController(TaskRepository repo) {
        this.repo = repo;
    }

    @GetMapping
    public Map<String, Object> getAll() {
        List<Task> tasks = repo.findAll();
        return Map.of("success", true, "total", tasks.size(), "data", tasks);
    }

    @PostMapping
    public Map<String, Object> create(@RequestBody Task task) {
        Task saved = repo.save(task);
        return Map.of("success", true, "data", saved);
    }

    @PutMapping("/{id}")
    public Map<String, Object> update(@PathVariable Long id, @RequestBody Task updated) {
        updated.setId(id);
        return Map.of("success", true, "data", repo.save(updated));
    }

    @DeleteMapping("/{id}")
    public Map<String, Object> delete(@PathVariable Long id) {
        repo.deleteById(id);
        return Map.of("success", true);
    }
}
```

---

## 4. Ext JS 3.4 Static Assets Structure
Download and extract the open-source `ext-3.4.1.1-gpl.zip` archive and place the required library assets inside `src/main/resources/static/`:

```text
src/main/resources/static/
├── ext-3.4.1/
│   ├── adapter/
│   │   └── ext/
│   │       └── ext-base.js
│   ├── ext-all.js
│   └── resources/          # Full CSS and image assets directory
├── app.js
└── index.html
```

---

## 5. Frontend Implementation (Ext JS 3.4)

### `src/main/resources/static/index.html`
```html
<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <title>Ext JS 3.4 Automation Demo</title>
    <link rel="stylesheet" type="text/css" href="ext-3.4.1/resources/css/ext-all.css" />
    <script type="text/javascript" src="ext-3.4.1/adapter/ext/ext-base.js"></script>
    <script type="text/javascript" src="ext-3.4.1/ext-all.js"></script>
    <script type="text/javascript" src="app.js"></script>
</head>
<body></body>
</html>
```

### `src/main/resources/static/app.js`
```javascript
Ext.onReady(function() {
    Ext.QuickTips.init();

    var store = new Ext.data.JsonStore({
        url: '/api/tasks',
        root: 'data',
        totalProperty: 'total',
        idProperty: 'id',
        autoLoad: true,
        fields: ['id', 'title', 'status', 'priority']
    });

    var grid = new Ext.grid.GridPanel({
        id: 'task-grid',
        store: store,
        title: 'Task Tracker (Ext JS 3.4 + Spring Boot + Postgres)',
        height: 450,
        width: 750,
        renderTo: Ext.getBody(),
        loadMask: true,
        columns: [
            { header: 'ID', dataIndex: 'id', width: 50 },
            { header: 'Title', dataIndex: 'title', width: 350 },
            { header: 'Status', dataIndex: 'status', width: 150 },
            { header: 'Priority', dataIndex: 'priority', width: 150 }
        ],
        tbar: [{
            text: 'Add Task',
            handler: function() { openTaskWindow(); }
        }, {
            text: 'Delete Selected',
            handler: function() {
                var rec = grid.getSelectionModel().getSelected();
                if (!rec) return;
                Ext.Ajax.request({
                    url: '/api/tasks/' + rec.get('id'),
                    method: 'DELETE',
                    success: function() { store.reload(); }
                });
            }
        }]
    });

    function openTaskWindow() {
        var form = new Ext.form.FormPanel({
            baseCls: 'x-plain',
            labelWidth: 75,
            items: [{
                xtype: 'textfield',
                fieldLabel: 'Title',
                name: 'title',
                allowBlank: false,
                anchor: '100%'
            }, {
                xtype: 'combo',
                fieldLabel: 'Status',
                name: 'status',
                mode: 'local',
                triggerAction: 'all',
                editable: false,
                store: ['Open', 'In Progress', 'Done'],
                value: 'Open',
                anchor: '100%'
            }, {
                xtype: 'combo',
                fieldLabel: 'Priority',
                name: 'priority',
                mode: 'local',
                triggerAction: 'all',
                editable: false,
                store: ['Low', 'Medium', 'High'],
                value: 'Medium',
                anchor: '100%'
            }]
        });

        var win = new Ext.Window({
            title: 'New Task',
            width: 350,
            height: 200,
            modal: true,
            layout: 'fit',
            padding: 10,
            items: form,
            buttons: [{
                text: 'Save',
                handler: function() {
                    if (!form.getForm().isValid()) return;
                    Ext.Ajax.request({
                        url: '/api/tasks',
                        method: 'POST',
                        jsonData: form.getForm().getValues(),
                        success: function() {
                            store.reload();
                            win.close();
                        }
                    });
                }
            }]
        });
        win.show();
    }
});
```

---

## 6. Verification Steps
1. Ensure PostgreSQL is running and `extjs_demo` is created.
2. Run the application via `./mvnw spring-boot:run`.
3. Navigate to `http://localhost:8080/index.html` and verify initial database rows render in the grid, new tasks can be added via the modal `Ext.Window`, and selected rows can be deleted.
