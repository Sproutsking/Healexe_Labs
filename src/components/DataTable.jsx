export default function DataTable({ headings, rows, emptyMessage = "Nothing here yet." }) {
  return (
    <table>
      <thead>
        <tr>
          {headings.map((heading) => <th key={heading}>{heading}</th>)}
        </tr>
      </thead>
      <tbody>
        {rows.length ? rows : (
          <tr>
            <td colSpan={headings.length}>{emptyMessage}</td>
          </tr>
        )}
      </tbody>
    </table>
  );
}
