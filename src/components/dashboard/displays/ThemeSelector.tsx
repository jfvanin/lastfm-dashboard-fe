interface ThemeSelectorProps {
  currentTheme: string
  onUpdateTheme: (theme: string) => void
}

export default function ThemeSelector({ currentTheme, onUpdateTheme }: ThemeSelectorProps) {
  return (
    <div className="m-6">
      <div className="float-right mr-8 mb-8">
        <label htmlFor="colorPalette" className="mr-3">Select Chart Color Palette:</label>
        <select
          id="colorPalette"
          className="bg-black text-gray-400 p-2 rounded border border-gray-700"
          value={currentTheme}
          onChange={e => onUpdateTheme(e.target.value)}
        >
          {Array.from({ length: 10 }, (_, i) => i + 1).map(i => (
            <option key={i} value={`palette${i}`}>Palette {i}</option>
          ))}
        </select>
      </div>
    </div>
  )
}
