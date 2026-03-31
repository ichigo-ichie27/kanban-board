import { BoardProvider } from './context/BoardContext';
import { Board } from './components/Board';

function App() {
  return (
    <BoardProvider>
      <div className="h-screen flex flex-col overflow-hidden">
        {/* Header - fixed at top */}
        <header className="flex-shrink-0 glass rounded-none border-t-0 border-l-0 border-r-0 px-4 py-3">
          <div className="flex items-center justify-between max-w-full">
            <h1 className="text-xl font-bold text-white">Kanban Board</h1>
            <p className="text-white/60 text-sm">
              Drag cards between columns • Data saved locally
            </p>
          </div>
        </header>

        {/* Board - scrollable area */}
        <main className="flex-1 overflow-hidden">
          <Board />
        </main>
      </div>
    </BoardProvider>
  );
}

export default App;