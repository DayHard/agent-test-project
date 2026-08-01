# Snake Game

A classic Snake game playable in the browser, built with **ASP.NET Core 9**.

## Requirements

- [.NET 9 SDK](https://dotnet.microsoft.com/download/dotnet/9.0)

## Run the game

```bash
cd SnakeGame
dotnet run
```

Open the URL shown in the terminal (typically `http://localhost:5000`).

## Controls

| Key | Action |
|-----|--------|
| Arrow keys / WASD | Move the snake |
| Space | Pause / resume |
| Enter | Restart after game over |

## Project structure

```
SnakeGame/
├── Program.cs          # ASP.NET Core host and static file serving
├── wwwroot/
│   ├── index.html      # Game page
│   ├── css/site.css    # Styling
│   └── js/game.js      # Snake game logic
└── SnakeGame.csproj
```
