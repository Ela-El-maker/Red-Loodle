export interface HomePillar {
  id: string;
  title: string;
  description: string;
  items: string[];
}

export interface HomePageContentDocument {
  heroLabel: string;
  heroDescription: string;
  whatSectionTitle: string;
  whatSectionDescription: string;
  pillars: HomePillar[];
  quoteText: string;
  createdAt: string;
  updatedAt: string;
}

export interface AboutPrinciple {
  id: string;
  title: string;
  body: string;
}

export interface AboutDocStep {
  step: string;
  desc: string;
}

export interface AboutPageContentDocument {
  introLine: string;
  principles: AboutPrinciple[];
  docSteps: AboutDocStep[];
  tools: string[];
  originParagraphOne: string;
  originParagraphTwo: string;
  createdAt: string;
  updatedAt: string;
}
