namespace Minesweeper.Models;

public enum CellState
{
    Hidden,
    Revealed,
    Flagged
}

public sealed class Cell
{
    public bool IsMine { get; set; }
    public int AdjacentMines { get; set; }
    public CellState State { get; set; }
}

public sealed class MinesweeperGame
{
    private readonly Random _random = new();

    public int Rows { get; }
    public int Cols { get; }
    public int MineCount { get; }
    public Cell[,] Board { get; private set; }
    public bool IsGameOver { get; private set; }
    public bool IsWon { get; private set; }
    public bool IsFirstClick { get; private set; } = true;

    public MinesweeperGame(int rows, int cols, int mineCount)
    {
        Rows = rows;
        Cols = cols;
        MineCount = mineCount;
        Board = new Cell[rows, cols];
        InitializeEmptyBoard();
    }

    public int FlagCount
    {
        get
        {
            var count = 0;
            for (var r = 0; r < Rows; r++)
            {
                for (var c = 0; c < Cols; c++)
                {
                    if (Board[r, c].State == CellState.Flagged)
                    {
                        count++;
                    }
                }
            }

            return count;
        }
    }

    public int RemainingMines => MineCount - FlagCount;

    public void Reset()
    {
        IsGameOver = false;
        IsWon = false;
        IsFirstClick = true;
        InitializeEmptyBoard();
    }

    public bool Reveal(int row, int col)
    {
        if (IsGameOver || IsWon)
        {
            return false;
        }

        var cell = Board[row, col];
        if (cell.State is CellState.Flagged or CellState.Revealed)
        {
            return false;
        }

        if (IsFirstClick)
        {
            PlaceMines(row, col);
            IsFirstClick = false;
        }

        cell.State = CellState.Revealed;

        if (cell.IsMine)
        {
            IsGameOver = true;
            RevealAllMines();
            return true;
        }

        if (cell.AdjacentMines == 0)
        {
            FloodFill(row, col);
        }

        CheckWin();
        return true;
    }

    public bool ToggleFlag(int row, int col)
    {
        if (IsGameOver || IsWon)
        {
            return false;
        }

        var cell = Board[row, col];
        if (cell.State == CellState.Revealed)
        {
            return false;
        }

        cell.State = cell.State == CellState.Flagged ? CellState.Hidden : CellState.Flagged;
        return true;
    }

    private void InitializeEmptyBoard()
    {
        for (var r = 0; r < Rows; r++)
        {
            for (var c = 0; c < Cols; c++)
            {
                Board[r, c] = new Cell();
            }
        }
    }

    private void PlaceMines(int safeRow, int safeCol)
    {
        var placed = 0;
        while (placed < MineCount)
        {
            var r = _random.Next(Rows);
            var c = _random.Next(Cols);

            if (Board[r, c].IsMine)
            {
                continue;
            }

            if (Math.Abs(r - safeRow) <= 1 && Math.Abs(c - safeCol) <= 1)
            {
                continue;
            }

            Board[r, c].IsMine = true;
            placed++;
        }

        CalculateAdjacentMines();
    }

    private void CalculateAdjacentMines()
    {
        for (var r = 0; r < Rows; r++)
        {
            for (var c = 0; c < Cols; c++)
            {
                if (!Board[r, c].IsMine)
                {
                    Board[r, c].AdjacentMines = CountAdjacentMines(r, c);
                }
            }
        }
    }

    private int CountAdjacentMines(int row, int col)
    {
        var count = 0;

        for (var dr = -1; dr <= 1; dr++)
        {
            for (var dc = -1; dc <= 1; dc++)
            {
                if (dr == 0 && dc == 0)
                {
                    continue;
                }

                var nr = row + dr;
                var nc = col + dc;

                if (nr >= 0 && nr < Rows && nc >= 0 && nc < Cols && Board[nr, nc].IsMine)
                {
                    count++;
                }
            }
        }

        return count;
    }

    private void FloodFill(int row, int col)
    {
        for (var dr = -1; dr <= 1; dr++)
        {
            for (var dc = -1; dc <= 1; dc++)
            {
                if (dr == 0 && dc == 0)
                {
                    continue;
                }

                var nr = row + dr;
                var nc = col + dc;

                if (nr < 0 || nr >= Rows || nc < 0 || nc >= Cols)
                {
                    continue;
                }

                var cell = Board[nr, nc];
                if (cell.State == CellState.Hidden && !cell.IsMine)
                {
                    cell.State = CellState.Revealed;
                    if (cell.AdjacentMines == 0)
                    {
                        FloodFill(nr, nc);
                    }
                }
            }
        }
    }

    private void CheckWin()
    {
        for (var r = 0; r < Rows; r++)
        {
            for (var c = 0; c < Cols; c++)
            {
                var cell = Board[r, c];
                if (!cell.IsMine && cell.State != CellState.Revealed)
                {
                    return;
                }
            }
        }

        IsWon = true;
    }

    private void RevealAllMines()
    {
        for (var r = 0; r < Rows; r++)
        {
            for (var c = 0; c < Cols; c++)
            {
                if (Board[r, c].IsMine)
                {
                    Board[r, c].State = CellState.Revealed;
                }
            }
        }
    }
}
