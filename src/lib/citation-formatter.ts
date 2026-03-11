export type CitationStyle = 'APA' | 'MLA' | 'Chicago' | 'IEEE';

export interface CitationData {
  title: string;
  authors: string[];
  year: string;
  doi?: string;
  source?: string;
}

export function formatCitation(citation: CitationData, style: CitationStyle): string {
  const { title, authors, year, doi } = citation;
  const authorList = authors.join(', ');

  switch (style) {
    case 'APA':
      // Author, A. A. (Year). Title of article.
      return `${authorList} (${year}). ${title}.${doi ? ` https://doi.org/${doi}` : ''}`;
    
    case 'MLA':
      // Author. "Title." Source, Year.
      return `${authorList}. "${title}." ${citation.source || 'Academic Database'}, ${year}.${doi ? ` DOI: ${doi}` : ''}`;
    
    case 'Chicago':
      // Author. "Title." Year.
      return `${authorList}. "${title}." ${year}.${doi ? ` ${doi}` : ''}`;
    
    case 'IEEE':
      // [1] Author, "Title," Source, Year.
      return `${authorList}, "${title}," ${citation.source || 'Academic Database'}, ${year}.`;
    
    default:
      return `${authorList} (${year}). ${title}.`;
  }
}

export function formatInText(citation: CitationData, style: CitationStyle): string {
  const primaryAuthor = citation.authors[0]?.split(' ').pop() || 'Unknown';
  const year = citation.year;

  switch (style) {
    case 'APA':
      return `(${primaryAuthor}, ${year})`;
    case 'MLA':
      return `(${primaryAuthor})`;
    case 'Chicago':
      return `(${primaryAuthor} ${year})`;
    case 'IEEE':
      return `[1]`;
    default:
      return `(${primaryAuthor}, ${year})`;
  }
}
