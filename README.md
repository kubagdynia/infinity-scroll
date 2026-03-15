# Infinity Scroll

This is a sample full-stack project that shows a few ways to build an infinite scrolling user list.

The project has two parts:

- `backend/InfinityScroll/InfinityScroll` - ASP.NET Core Minimal API
- `frontend/InfinityScroll` - Angular

The backend provides a paged users API, and the frontend shows it in three variants:

- `classic` - regular full-page infinite scroll
- `virtual` - Angular CDK Virtual Scroll version
- `zorro` - UI variant built with ng-zorro

## What This Project Does

- loads users from the API in pages
- loads the next pages while scrolling
- shows loading, error, and finished states
- lets you compare a few ways to render the same list

## Requirements

Before running the project, install:

- .NET SDK 10
- Node.js and npm

It is best to use an LTS version of Node.js. Angular works here, but it warns when using odd-numbered Node versions such as 25.x.

## Installation

Install dependencies in the root folder:

```bash
npm install
```

Install frontend dependencies:

```bash
npm install --prefix frontend/InfinityScroll
```

## Run Locally

The simplest way to run the whole project is from the root folder:

```bash
npm run dev
```

This starts both:

- backend at `http://localhost:5218`
- Angular frontend at `http://127.0.0.1:4200`

The frontend uses a proxy, so `/api` requests are forwarded to the backend.

## Useful URLs

- app: `http://127.0.0.1:4200`
- classic view: `http://127.0.0.1:4200/classic`
- virtual scroll view: `http://127.0.0.1:4200/virtual`
- ng-zorro view: `http://127.0.0.1:4200/zorro`
- backend API: `http://localhost:5218/api/v1/users?pageNumber=1&pageSize=20`

## Main Commands

Run locally:

```bash
npm run dev
```

Build the whole project:

```bash
npm run build
```

Run frontend tests and build the backend:

```bash
npm run test
```

Run end-to-end tests:

```bash
npm run e2e
```

Publish the backend together with the built frontend:

```bash
npm run publish
```

During publish, the backend automatically builds the frontend and copies its files into `wwwroot`.

## Folder Structure

```text
backend/
  InfinityScroll/
    InfinityScroll/
frontend/
  InfinityScroll/
```

## Notes

- in development, the backend may simulate API response delay
- in production, the backend serves the built frontend as static files
- the default app route is `classic`
