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
