import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { DialogService, DynamicDialogModule } from 'primeng/dynamicdialog';

import { TaskService } from './services/task';
import { TaskDialog } from './task-dialog/task-dialog';

@Component({
  selector: 'app-root',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CommonModule, TableModule, ButtonModule, DynamicDialogModule],
  providers: [DialogService],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App implements OnInit {
  tasks: any[] = [];

  constructor(
    private taskService: TaskService,
    private cdref: ChangeDetectorRef,
    private dialogService: DialogService
  ) {}

  ngOnInit() {
    this.loadTasks();
  }

  loadTasks() {
    this.taskService.getTasks().subscribe(data => {
      console.log('Gelen görevler:', data);
      this.tasks = [...data];
      this.cdref.detectChanges();
    });
  }

  getTaskId(task: any): number {
    return task.id ?? task.Id;
  }

  getTaskTitle(task: any): string {
    return task.title ?? task.Title;
  }

  openDialog() {
    const ref = this.dialogService.open(TaskDialog, {
      header: 'Görev Ekle',
      width: '400px',
      modal: true
    });

    ref?.onClose.subscribe((title: string) => {
      if (title && title.trim()) {
        const newTask = { title: title.trim() };

        this.taskService.addTask(newTask).subscribe({
          next: () => {
            this.loadTasks();
          },
          error: (err) => {
            console.log('EKLEME HATASI:', err);
          }
        });
      }
    });
  }

  editTask(task: any) {
    const ref = this.dialogService.open(TaskDialog, {
      header: 'Görev Düzenle',
      width: '400px',
      modal: true,
      data: {
        title: this.getTaskTitle(task)
      }
    });

    ref?.onClose.subscribe((title: string) => {
      if (title && title.trim()) {
        const id = this.getTaskId(task);
        const updatedTask = {
          id: id,
          title: title.trim()
        };

        this.taskService.updateTask(id, updatedTask).subscribe({
          next: () => {
            this.loadTasks();
          },
          error: (err) => {
            console.log('DÜZENLEME HATASI:', err);
          }
        });
      }
    });
  }

  deleteTask(task: any) {
    const id = this.getTaskId(task);

    if (!confirm('Bu görevi silmek istediğine emin misin?')) {
      return;
    }

    this.taskService.deleteTask(id).subscribe({
      next: () => {
        this.loadTasks();
      },
      error: (err) => {
        console.log('SİLME HATASI:', err);
      }
    });
  }
  scrollToTop() {
  window.scrollTo({
    top: 0,
    behavior: 'smooth'
  });
}
}