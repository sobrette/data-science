import type { QuizQuestion } from '../../types';

const quiz: QuizQuestion[] = [
  {
    id: 'p4f-1', kind: 'concept', reference: 'File handling',
    prompt: 'What happens to an existing file\'s contents when you call `open(path, "w")`?',
    options: [
      { text: 'New text is appended', why: 'That is mode `"a"`.' },
      { text: 'The file is emptied immediately, before anything is written', why: 'Correct.' },
      { text: '`FileExistsError` is raised', why: 'That is mode `"x"`.' },
      { text: 'Nothing, until you call `save()`', why: 'File objects have no `save()`; truncation happens on open.' },
    ],
    correct: 1,
    explanation: 'Use `"x"` when you must not overwrite, and `"a"` to append.',
  },
  {
    id: 'p4f-2', kind: 'concept', reference: 'Understanding the with statement',
    prompt: 'Why is `with open(...) as f:` preferred over calling `open()` and `close()` yourself?',
    options: [
      { text: 'It reads files faster', why: 'The speed is the same.' },
      { text: 'It guarantees the file is closed (buffers flushed, handle released) even if an exception occurs', why: 'Correct.' },
      { text: 'It automatically detects the encoding', why: 'You still pass `encoding=`.' },
      { text: 'It locks the file against other programs', why: 'It does not lock anything.' },
    ],
    correct: 1,
    explanation: 'Unflushed buffers can lose the last chunk of data written.',
  },
  {
    id: 'p4f-3', kind: 'debugging', reference: 'Text, bytes and encodings',
    prompt: 'Your report shows "cafÃ©" instead of "café". What happened?',
    options: [
      { text: 'The file is corrupted', why: 'The bytes are fine; they were decoded wrongly.' },
      { text: 'UTF-8 bytes were decoded with a single-byte encoding such as latin-1 or cp1252', why: 'Correct. Mojibake.' },
      { text: 'Python cannot represent accents', why: 'Python strings are full Unicode.' },
      { text: 'The font is missing', why: 'The characters themselves are wrong, not their rendering.' },
    ],
    correct: 1,
    explanation: 'Decode with the encoding the file was written in. Pass `encoding="utf-8"` explicitly.',
  },
  {
    id: 'p4f-4', kind: 'scenario', reference: 'Reading text files',
    prompt: 'What is the right way to count error lines in a 30 GB log file?',
    options: [
      { text: '`f.read().count("ERROR")`', why: 'That loads 30 GB into memory.' },
      { text: '`sum(1 for line in f if "ERROR" in line)`', why: 'Correct. It streams one line at a time.' },
      { text: '`len(f.readlines())`', why: 'That loads everything, and counts all lines.' },
      { text: '`f.split("ERROR")`', why: 'File objects have no `split`.' },
    ],
    correct: 1,
    explanation: 'File objects are lazy iterators over lines.',
  },
  {
    id: 'p4f-5', kind: 'output', reference: 'The pathlib module',
    prompt: 'For `p = Path("data") / "raw" / "sales_2024.csv"`, what are `p.stem` and `p.suffix`?',
    options: [
      { text: '`"sales_2024"` and `".csv"`', why: 'Correct.' },
      { text: '`"sales_2024.csv"` and `"csv"`', why: '`name` is the full file name, and `suffix` includes the dot.' },
      { text: '`"data"` and `".csv"`', why: '`stem` belongs to the last component.' },
      { text: '`"raw"` and `"sales_2024.csv"`', why: 'Those are `parent.name` and `name`.' },
    ],
    correct: 0,
    explanation: 'Use `with_suffix(".parquet")` to change the extension.',
  },
  {
    id: 'p4f-6', kind: 'output', reference: 'Reading CSV files',
    prompt: 'What does `csv.reader` produce for the line `T9,"Smith, Jane",12.50`?',
    options: [
      { text: '`["T9", "\\"Smith", " Jane\\"", "12.50"]`', why: 'That is what naive `split(",")` produces.' },
      { text: '`["T9", "Smith, Jane", "12.50"]`', why: 'Correct. Quoted commas stay inside the field.' },
      { text: '`["T9", "Smith, Jane", 12.5]`', why: 'The csv module never converts types.' },
      { text: '`{"T9": "Smith, Jane"}`', why: 'That is not how `csv.reader` works.' },
    ],
    correct: 1,
    explanation: 'All values are strings; convert them explicitly.',
  },
  {
    id: 'p4f-7', kind: 'debugging', reference: 'Reading CSV files',
    prompt: 'A CSV written on Windows has a blank line between every row. What was forgotten?',
    options: [
      { text: '`encoding="utf-8"`', why: 'Encodings do not add lines.' },
      { text: '`newline=""` when opening the file for the csv module', why: 'Correct.' },
      { text: '`writer.writeheader()`', why: 'That only writes the header.' },
      { text: '`delimiter=";"`', why: 'The delimiter does not affect line endings.' },
    ],
    correct: 1,
    explanation: 'The csv module writes `\\r\\n` itself; text-mode translation then doubles it on Windows.',
  },
  {
    id: 'p4f-8', kind: 'syntax', reference: 'Reading and writing JSON',
    prompt: 'Which call parses a JSON **string** into Python objects?',
    options: [
      { text: '`json.load(text)`', why: '`load` expects a file object.' },
      { text: '`json.loads(text)`', why: 'Correct. The "s" stands for string.' },
      { text: '`json.dumps(text)`', why: 'That serialises Python to a string.' },
      { text: '`json.parse(text)`', why: 'That is JavaScript\'s `JSON.parse`.' },
    ],
    correct: 1,
    explanation: '`load`/`dump` work with files; `loads`/`dumps` work with strings.',
  },
  {
    id: 'p4f-9', kind: 'output', reference: 'What JSON cannot represent',
    prompt: 'What does `json.dumps({"day": date(2024, 3, 1)})` do?',
    options: [
      { text: 'Writes `{"day": "2024-03-01"}`', why: 'Only with `default=str`.' },
      { text: 'Raises `TypeError: Object of type date is not JSON serializable`', why: 'Correct.' },
      { text: 'Writes the date as a number', why: 'No automatic conversion happens.' },
      { text: 'Writes `null`', why: 'Unsupported values are not silently nulled.' },
    ],
    correct: 1,
    explanation: 'JSON has no date type. Convert to ISO 8601 strings explicitly, or pass `default=`.',
  },
  {
    id: 'p4f-10', kind: 'syntax', reference: 'Parsing and formatting',
    prompt: 'Which call parses `"10/03/2024 14:05"` as 10 March 2024?',
    options: [
      { text: '`datetime.strptime(s, "%m/%d/%Y %H:%M")`', why: 'That reads it as 3 October.' },
      { text: '`datetime.strptime(s, "%d/%m/%Y %H:%M")`', why: 'Correct.' },
      { text: '`datetime.strftime(s, "%d/%m/%Y %H:%M")`', why: '`strftime` formats; it does not parse.' },
      { text: '`date.fromisoformat(s)`', why: 'The string is not in ISO format.' },
    ],
    correct: 1,
    explanation: 'Parse with **p**arse (`strptime`); format with **f**ormat (`strftime`). Use ISO 8601 to avoid ambiguity.',
  },
  {
    id: 'p4f-11', kind: 'output', reference: 'Date arithmetic with timedelta',
    prompt: 'For `dur = timedelta(days=1, hours=2)`, what are `dur.seconds` and `dur.total_seconds()`?',
    options: [
      { text: '`93600` and `93600.0`', why: '`.seconds` excludes whole days.' },
      { text: '`7200` and `93600.0`', why: 'Correct.' },
      { text: '`7200` and `7200.0`', why: '`total_seconds()` includes the day.' },
      { text: '`2` and `26`', why: 'These are seconds, not hours.' },
    ],
    correct: 1,
    explanation: 'Use `total_seconds()` for durations.',
  },
  {
    id: 'p4f-12', kind: 'concept', reference: 'Time zones',
    prompt: 'What is the recommended way to store event timestamps?',
    options: [
      { text: 'Naive local times of the server', why: 'Ambiguous, and they break when servers or DST change.' },
      { text: 'Aware UTC datetimes, converted to local zones only for display or local-calendar logic', why: 'Correct.' },
      { text: 'Strings in the user\'s format', why: 'Hard to compare, and ambiguous.' },
      { text: 'Fixed offsets such as +01:00 for each city', why: 'Offsets change with daylight saving time.' },
    ],
    correct: 1,
    explanation: 'Use `datetime.now(timezone.utc)` and `zoneinfo.ZoneInfo("Europe/London")`.',
  },
  {
    id: 'p4f-13', kind: 'debugging', reference: 'Time zones',
    prompt: 'Comparing `datetime(2024, 3, 1, 12)` with `datetime(2024, 3, 1, tzinfo=timezone.utc)` raises `TypeError`. Why?',
    options: [
      { text: 'Datetimes cannot be compared', why: 'They can when both are naive or both are aware.' },
      { text: 'One is naive and the other aware, so Python refuses to guess the zone', why: 'Correct.' },
      { text: 'The hour must be specified in both', why: 'The missing hour defaults to 0.' },
      { text: '`timezone.utc` is deprecated', why: 'It is current; `datetime.utcnow()` is deprecated.' },
    ],
    correct: 1,
    explanation: 'Make the naive value aware (`.replace(tzinfo=...)` if you know its zone) before comparing.',
  },
  {
    id: 'p4f-14', kind: 'comparison', reference: 'Comparisons with other languages',
    prompt: 'Which Python construct corresponds to C#\'s `Path.Combine("data", "raw")`?',
    options: [
      { text: '`"data" + "raw"`', why: 'This loses the separator.' },
      { text: '`Path("data") / "raw"`', why: 'Correct. (`os.path.join` also works.)' },
      { text: '`Path.combine("data", "raw")`', why: '`pathlib` has no `combine` method.' },
      { text: '`"data\\\\raw"`', why: 'Hard-coded separators are not portable.' },
    ],
    correct: 1,
    explanation: 'The `/` operator on Path objects uses the right separator for the platform.',
  },
];

export default quiz;
