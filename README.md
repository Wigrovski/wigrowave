<div align="center">
<img width="1200" height="750" alt="Wigrorwave UI" src="./hero.png" />
</div>

# Wigrorwave — Generative Ambient System

Wigrorwave — это автономная система генерации эмбиент-музыки. Она сочетает синт‑движок, модуляции, дроны и секвенсор, позволяя быстро собирать атмосферные звуковые полотна и управлять ими в реальном времени.

## Быстрый старт

**Требования:** Node.js

1. Установите зависимости:
   `npm install`
2. Запустите dev‑сервер:
   `npm run dev`

## Docker

Сборка образа:
`docker build -t wigrowave-ambient .`

Запуск контейнера:
`docker run --rm -p 8080:80 wigrowave-ambient`
