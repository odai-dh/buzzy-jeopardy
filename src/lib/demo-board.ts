/** The round on the home page. Clues are statements, responses are questions. */
type DemoClue = [clueText: string, answer: string];

const board: Record<string, DemoClue[]> = {
  Bees: [
    ['A hive stores this to get through the winter.', 'What is honey?'],
    ['Honeybees do this dance to tell the hive where the flowers are.', 'What is the waggle dance?'],
    ['A bee has this many wings.', 'What is four?'],
    ['Each cell in a honeycomb has this many sides.', 'What is six?'],
    ['A larva fed only this grows up to be a queen.', 'What is royal jelly?'],
  ],
  Sweden: [
    ['This capital is spread across 14 islands.', 'What is Stockholm?'],
    ['Swedes have this word for stopping work to have coffee and something sweet.', 'What is fika?'],
    ['Ingvar Kamprad was 17 when he founded this company in 1943.', 'What is IKEA?'],
    ['This warship sank on its first voyage in 1628 and now has its own museum.', 'What is the Vasa?'],
    ['On 3 September 1967, every driver in Sweden started doing this.', 'What is driving on the right?'],
  ],
  Space: [
    ['This is the planet closest to the Sun.', 'What is Mercury?'],
    ['He was the first person to walk on the Moon.', 'Who is Neil Armstrong?'],
    ['This is the largest moon of Saturn.', 'What is Titan?'],
    ['This planet is tipped so far over that it spins on its side.', 'What is Uranus?'],
    ['Launched in 1977, this probe is farther from Earth than anything else people have made.', 'What is Voyager 1?'],
  ],
  'The web': [
    ['You see this number when a page is not there.', 'What is 404?'],
    ['He proposed the World Wide Web while working at CERN in 1989.', 'Who is Tim Berners-Lee?'],
    ['These three letters give a web page its colours and layout.', 'What is CSS?'],
    ['Brendan Eich wrote the first version of this language in ten days in 1995.', 'What is JavaScript?'],
    ['A server that replies with status 418 is claiming to be this.', 'What is a teapot?'],
  ],
  Movies: [
    ['This young clownfish gets lost, and his father crosses an ocean to find him.', 'Who is Nemo?'],
    ['This 1975 film made people nervous about swimming in the sea.', 'What is Jaws?'],
    ['He directed Spirited Away.', 'Who is Hayao Miyazaki?'],
    ['Neo takes the pill of this colour in The Matrix.', 'What is red?'],
    ['This 1995 film was the first feature made entirely with computer animation.', 'What is Toy Story?'],
  ],
};

export const demoBoard = Object.entries(board).map(([name, clues]) => ({
  name,
  clues: clues.map(([clueText, answer], index) => ({ clueText, answer, value: (index + 1) * 200 })),
}));
