import { playableLanguages } from '#lib/data/vocabulary.js';
import type { Story, Text } from './stories';

/*
 * English-only stories (see `languages` on Story): everyday life, small mysteries, travel,
 * community projects and ideas to argue about, one set per level. German-only stories live in
 * germanStories.ts; the multilingual core stays in stories.ts. Each story uses common classroom
 * vocabulary at its level, keeps the first answer of every question/reply as the correct one, and
 * has at least three wrong answers' worth of variety.
 */

// The same English text in every language slot, for stories limited to English learners.
export function english(text: string): Text {
  return Object.fromEntries(playableLanguages.map(({ code }) => [code, text])) as Text;
}

export const englishStories: Story[] = [
  {
    id: 'a1-english-pancakes',
    level: 'a1',
    scene: 'home',
    cast: ['mia', 'tom', 'lilith'],
    languages: ['en'],
    title: english('Pancakes on a Rainy Day'),
    beats: [
      {
        kind: 'narration',
        text: english(
          'It is Sunday morning. Rain runs down the kitchen window. Mia and Tom are still in their pyjamas.',
        ),
      },
      { kind: 'line', speaker: 'mia', mood: 'happy', text: english("The weather is terrible. Let's make pancakes!") },
      { kind: 'line', speaker: 'tom', text: english('Good idea. We need flour, milk, eggs and a little sugar.') },
      {
        kind: 'narration',
        text: english('Tom opens the cupboard. There is flour and sugar, but there are no eggs.'),
      },
      { kind: 'line', speaker: 'mia', text: english('Oh no. I can borrow two eggs from Oma next door.') },
      {
        kind: 'narration',
        text: english(
          'Mia puts on her yellow raincoat and runs to the next house. She comes back in three minutes with four eggs.',
        ),
      },
      { kind: 'line', speaker: 'tom', mood: 'happy', text: english('Perfect! Now please pass me the big blue bowl.') },
      {
        kind: 'narration',
        text: english(
          'Tom mixes the flour, milk and eggs. Mia puts butter in a hot pan. Lilith sits on a chair and watches.',
        ),
      },
      { kind: 'line', speaker: 'lilith', mood: 'curious', sfx: 'meow', text: english('Miau?') },
      {
        kind: 'line',
        speaker: 'mia',
        text: english('You can have a tiny piece later, Lilith. Cats do not eat pancakes.'),
      },
      {
        kind: 'narration',
        text: english('The first pancake is round and golden. It smells like honey and warm milk.'),
      },
      { kind: 'line', speaker: 'tom', text: english('Hello {name}! Would you like the first pancake?') },
      {
        kind: 'reply',
        to: 'tom',
        options: [
          english('Yes, please! I love pancakes.'),
          english('No, thank you. I am a frying pan.'),
          english('I am not hungry. I ate the kitchen table.'),
        ],
      },
      {
        kind: 'narration',
        text: english(
          'They eat pancakes at the small table. Outside the rain gets softer, and the kitchen is warm and sweet.',
        ),
      },
      {
        kind: 'question',
        prompt: english('What day is it?'),
        options: [english('Sunday morning'), english('Monday evening'), english('Friday afternoon')],
      },
      {
        kind: 'question',
        prompt: english('What is the weather like?'),
        options: [english('It is raining.'), english('It is snowing.'), english('It is very sunny.')],
      },
      {
        kind: 'question',
        prompt: english('What do they need for the pancakes?'),
        options: [
          english('Flour, milk, eggs and sugar'),
          english('Rice, fish and tomatoes'),
          english('Coffee, bread and cheese'),
        ],
      },
      {
        kind: 'question',
        prompt: english('Where does Mia get the eggs?'),
        options: [english('From Oma next door'), english('From the supermarket'), english('From Lilith')],
      },
      {
        kind: 'question',
        prompt: english('What does Lilith do while Tom mixes?'),
        options: [
          english('She watches from a chair.'),
          english('She eats all the pancakes.'),
          english('She runs in the rain.'),
        ],
      },
    ],
  },
  {
    id: 'a1-english-library-card',
    level: 'a1',
    scene: 'library',
    cast: ['kim', 'oma'],
    languages: ['en'],
    title: english('The Library Card'),
    beats: [
      {
        kind: 'narration',
        text: english(
          'Kim and Oma walk into the city library. It is quiet and smells of paper and old wood. Oma wants a big book for the weekend.',
        ),
      },
      { kind: 'line', speaker: 'kim', text: english('Oma, do you have a library card?') },
      { kind: 'line', speaker: 'oma', text: english('No, I do not. I had one many years ago.') },
      {
        kind: 'narration',
        text: english(
          'Kim shows Oma the small desk near the door. A friendly woman gives Oma a white card and a welcome list.',
        ),
      },
      { kind: 'line', speaker: 'oma', mood: 'happy', text: english('Thank you! Can I take three books at a time?') },
      { kind: 'narration', text: english('The woman smiles and says: "Yes, and you can keep them for three weeks."') },
      {
        kind: 'line',
        speaker: 'kim',
        text: english('Look, Oma! Here are the large-print books. The letters are nice and big.'),
      },
      { kind: 'line', speaker: 'oma', text: english('Wonderful. I would like a mystery story from Scotland.') },
      {
        kind: 'narration',
        text: english(
          'Oma finds a red book about a lost train. Kim finds a comic about a brave mouse. Then Kim sees a small sign.',
        ),
      },
      { kind: 'line', speaker: 'kim', text: english('Shhh! In the library we must be quiet.') },
      {
        kind: 'line',
        speaker: 'oma',
        mood: 'laughing',
        text: english('Oh! You are right. I was talking too loudly again.'),
      },
      {
        kind: 'narration',
        text: english(
          'They sit by the window for a while. Oma reads the first page, and Kim draws the mouse. Then Oma asks the learner a question.',
        ),
      },
      {
        kind: 'line',
        speaker: 'oma',
        text: english('{name}, what do you like to read? A book, a comic or a newspaper?'),
      },
      {
        kind: 'reply',
        to: 'oma',
        options: [
          english('I like a good adventure book.'),
          english('I like to read my shoe.'),
          english('I never open anything with pages.'),
        ],
      },
      { kind: 'narration', text: english('Before they leave, Oma puts her new white card in her coat pocket.') },
      {
        kind: 'question',
        prompt: english('Where are Kim and Oma?'),
        options: [english('In the library'), english('In a bakery'), english('At the airport')],
      },
      {
        kind: 'question',
        prompt: english('Why does Oma need a card?'),
        options: [english('To take books home'), english('To buy coffee'), english('To open the door')],
      },
      {
        kind: 'question',
        prompt: english('How long can Oma keep the books?'),
        options: [english('For three weeks'), english('For one hour'), english('For one year')],
      },
      {
        kind: 'question',
        prompt: english('What kind of book does Oma want?'),
        options: [english('A mystery story'), english('A cookbook about soup'), english('A book about cars')],
      },
      {
        kind: 'question',
        prompt: english('Where does Oma put her card at the end?'),
        options: [english('In her coat pocket'), english('In the red book'), english('On the window')],
      },
    ],
  },
  {
    id: 'a1-english-ball-tree',
    level: 'a1',
    scene: 'park',
    cast: ['leo', 'mia', 'tom'],
    languages: ['en'],
    title: english('The Ball in the Tree'),
    beats: [
      { kind: 'narration', text: english('It is a warm afternoon in the park. Leo and Mia play with a green ball.') },
      { kind: 'line', speaker: 'mia', mood: 'happy', text: english('Leo, throw the ball to me!') },
      {
        kind: 'narration',
        text: english('Leo throws the ball too high. It hits a branch and stays in the old tree.'),
      },
      { kind: 'line', speaker: 'leo', text: english('Oh no! The ball is in the tree.') },
      { kind: 'line', speaker: 'mia', text: english('Can you climb the tree?') },
      { kind: 'line', speaker: 'leo', text: english('No, the first branch is too high for me.') },
      {
        kind: 'narration',
        text: english('Tom comes along with a book and a big yellow umbrella. He looks up at the green ball.'),
      },
      { kind: 'line', speaker: 'tom', text: english('Good afternoon! Do you need help?') },
      { kind: 'line', speaker: 'mia', text: english('Yes, please. Our ball is in the tree.') },
      {
        kind: 'narration',
        text: english(
          'Tom has a good idea. He stands under the tree and opens the umbrella. Leo shakes the branch with a long stick.',
        ),
      },
      {
        kind: 'line',
        speaker: 'tom',
        mood: 'curious',
        text: english('Wait... I hear something. Look, the wind is coming!'),
      },
      {
        kind: 'narration',
        text: english(
          "A strong wind moves the leaves. The ball falls down and lands in Tom's umbrella with a soft pop.",
        ),
      },
      { kind: 'line', speaker: 'leo', mood: 'laughing', text: english('Hooray! The umbrella caught it!') },
      { kind: 'line', speaker: 'mia', text: english('Thank you, Tom. Now let us all play together.') },
      { kind: 'line', speaker: 'tom', text: english('Hello {name}! Do you want to play with us too?') },
      {
        kind: 'reply',
        to: 'tom',
        options: [
          english('Yes, I would love to play!'),
          english('Sorry, I am a yellow umbrella.'),
          english('No, I only play with soup.'),
        ],
      },
      {
        kind: 'question',
        prompt: english('What ball do Leo and Mia play with?'),
        options: [english('A green ball'), english('A red ball'), english('A white ball')],
      },
      {
        kind: 'question',
        prompt: english('Where does the ball go?'),
        options: [english('Into the tree'), english('Into the lake'), english('Into a shop')],
      },
      {
        kind: 'question',
        prompt: english('What does Tom bring?'),
        options: [english('A book and a yellow umbrella'), english('A ladder and a cake'), english('A dog and a hat')],
      },
      {
        kind: 'question',
        prompt: english('How does the ball come down?'),
        options: [
          english('The wind moves it and Tom catches it.'),
          english('Tom climbs the tree.'),
          english('Mia buys a new ball.'),
        ],
      },
      {
        kind: 'question',
        prompt: english('What does Mia ask at the end?'),
        options: [
          english('That they all play together'),
          english('That Tom goes home'),
          english('That Leo climbs higher'),
        ],
      },
    ],
  },
  {
    id: 'a1-english-picnic-basket',
    level: 'a1',
    scene: 'market',
    cast: ['oma', 'mia'],
    languages: ['en'],
    title: english('The Picnic Basket'),
    beats: [
      {
        kind: 'narration',
        text: english('Oma and Mia go to the market on Saturday morning. They want to buy food for a picnic.'),
      },
      { kind: 'line', speaker: 'oma', text: english('Mia, we need bread, cheese and apples. And maybe a small cake.') },
      { kind: 'line', speaker: 'mia', mood: 'happy', text: english('Good plan! I can carry the basket.') },
      {
        kind: 'narration',
        text: english(
          'At the bread stall they buy a long brown loaf. At the cheese stall they buy a piece of blue cheese.',
        ),
      },
      { kind: 'line', speaker: 'oma', text: english('This cheese smells strong, but it tastes wonderful.') },
      {
        kind: 'narration',
        text: english('Mia puts the bread and cheese in the basket. Then she sees a stall with red apples.'),
      },
      { kind: 'line', speaker: 'mia', text: english('Look, Oma! The apples are on sale today.') },
      { kind: 'line', speaker: 'oma', text: english('Let us take six. One for each of us and a few for later.') },
      {
        kind: 'narration',
        text: english('When they walk away, Mia looks at her hand. Her hand is empty. The basket is not there!'),
      },
      { kind: 'line', speaker: 'mia', mood: 'worried', text: english('Oh no! I left our basket at the apple stall.') },
      { kind: 'line', speaker: 'oma', text: english('Do not worry. Let us go back.') },
      {
        kind: 'narration',
        text: english('The man at the apple stall smiles. He has the basket under the table. Nothing is missing.'),
      },
      { kind: 'line', speaker: 'mia', mood: 'happy', text: english('Thank you so much! That is very kind.') },
      { kind: 'line', speaker: 'oma', text: english('{name}, what would you put in your picnic basket?') },
      {
        kind: 'reply',
        to: 'oma',
        options: [
          english('Some bread, cheese and an apple, please.'),
          english('A pair of socks and a pencil.'),
          english('Only stones and cold tea cups.'),
        ],
      },
      {
        kind: 'question',
        prompt: english('Where do Oma and Mia go?'),
        options: [english('To the market'), english('To the doctor'), english('To the airport')],
      },
      {
        kind: 'question',
        prompt: english('What do they buy at the bread stall?'),
        options: [english('A long brown loaf'), english('A blue raincoat'), english('Six eggs')],
      },
      {
        kind: 'question',
        prompt: english('Why does Mia feel worried?'),
        options: [english('She cannot find the basket.'), english('She lost her shoes.'), english('Oma is sleeping.')],
      },
      {
        kind: 'question',
        prompt: english('Where is the basket?'),
        options: [english('At the apple stall'), english('Under the bridge'), english('In the bread')],
      },
      {
        kind: 'question',
        prompt: english('What does the man at the stall do?'),
        options: [english('He keeps the basket safe.'), english('He eats the cheese.'), english('He closes his shop.')],
      },
    ],
  },
  {
    id: 'a1-english-lost-sock',
    level: 'a1',
    scene: 'home',
    cast: ['tom', 'mia', 'lilith'],
    languages: ['en'],
    title: english('The Lost Sock'),
    beats: [
      {
        kind: 'narration',
        text: english('Tom wants to go running. He has his shoes, his blue shorts and one white sock.'),
      },
      { kind: 'line', speaker: 'tom', text: english('Mia, where is my other sock?') },
      { kind: 'line', speaker: 'mia', text: english('Look in the washing machine. Or on the sofa.') },
      {
        kind: 'narration',
        text: english('Tom looks in the washing machine. He looks under the sofa. He looks in the shoe box. No sock.'),
      },
      { kind: 'line', speaker: 'tom', mood: 'curious', text: english('This is strange. A sock cannot walk.') },
      { kind: 'line', speaker: 'mia', mood: 'laughing', text: english('Maybe Lilith knows something.') },
      {
        kind: 'narration',
        text: english('They find Lilith behind the armchair. She is sleeping on a small mountain of socks.'),
      },
      { kind: 'line', speaker: 'mia', text: english('Look at that! She has five socks, two scarves and a tea towel.') },
      { kind: 'line', speaker: 'lilith', mood: 'sleepy', sfx: 'purr', text: english('Miau...') },
      { kind: 'line', speaker: 'tom', mood: 'laughing', text: english('Lilith, that is my favourite running sock!') },
      {
        kind: 'narration',
        text: english(
          'Lilith opens one eye. She does not move. Tom gently takes his sock back and puts the rest in a basket.',
        ),
      },
      { kind: 'line', speaker: 'mia', text: english('I think she likes warm things. Let us give her an old towel.') },
      { kind: 'line', speaker: 'tom', text: english('Good idea. {name}, do you lose socks at home too?') },
      {
        kind: 'reply',
        to: 'tom',
        options: [
          english('Yes, sometimes my socks disappear too!'),
          english('No, my socks live in the fridge.'),
          english('I only wear paper bags on my feet.'),
        ],
      },
      {
        kind: 'question',
        prompt: english('What is Tom looking for?'),
        options: [english('His other white sock'), english('His running shoes'), english('A tea towel')],
      },
      {
        kind: 'question',
        prompt: english('Where does Tom look first?'),
        options: [english('In the washing machine'), english("In Lilith's bed"), english('At the park')],
      },
      {
        kind: 'question',
        prompt: english('Where is Lilith?'),
        options: [english('Behind the armchair'), english('On the balcony'), english('In the bathroom')],
      },
      {
        kind: 'question',
        prompt: english('What has Lilith collected?'),
        options: [english('Socks, scarves and a tea towel'), english('Books and shoes'), english('Apples and bread')],
      },
      {
        kind: 'question',
        prompt: english('What does Mia suggest for Lilith?'),
        options: [english('An old towel'), english('A new sock'), english('A cold shower')],
      },
    ],
  },
  {
    id: 'a2-english-wrong-suitcase',
    level: 'a2',
    scene: 'station',
    cast: ['kim', 'paul'],
    languages: ['en'],
    title: english('The Wrong Suitcase'),
    beats: [
      {
        kind: 'narration',
        text: english(
          'Kim is waiting at the station with a red suitcase. Paul is waiting at the same platform with a red suitcase too.',
        ),
      },
      { kind: 'line', speaker: 'kim', text: english('Excuse me, is this train going to Manchester?') },
      { kind: 'line', speaker: 'paul', text: english('Yes, it is. It leaves in ten minutes.') },
      {
        kind: 'narration',
        text: english(
          'Kim buys a coffee and comes back quickly. She takes the red suitcase next to her seat and gets on the train.',
        ),
      },
      {
        kind: 'narration',
        text: english(
          'Twenty minutes later, Kim wants her headphones. She opens the suitcase and stops. Inside is a grey jacket and a book about bridges.',
        ),
      },
      { kind: 'line', speaker: 'kim', mood: 'surprised', text: english('Wait a minute. These are not my clothes!') },
      {
        kind: 'narration',
        text: english(
          'At the next stop, Paul walks into the same carriage. He is carrying a red suitcase. He looks at it and then at Kim.',
        ),
      },
      { kind: 'line', speaker: 'paul', mood: 'curious', text: english('Excuse me, is that my suitcase?') },
      { kind: 'line', speaker: 'kim', text: english('I think so. And I think this one is mine!') },
      {
        kind: 'narration',
        text: english(
          'They put both suitcases on the table. They have the same colour and the same small scratch on the corner.',
        ),
      },
      {
        kind: 'line',
        speaker: 'paul',
        mood: 'laughing',
        text: english('The scratch is from my cat. She loves boxes more than beds.'),
      },
      {
        kind: 'line',
        speaker: 'kim',
        mood: 'happy',
        text: english('My cat does that too! Look, my name tag is inside this pocket.'),
      },
      {
        kind: 'narration',
        text: english(
          'They open the right suitcases and laugh. Then Paul takes out a paper and shows Kim the address of his hotel.',
        ),
      },
      {
        kind: 'line',
        speaker: 'paul',
        text: english('We are going to the same conference about bridges! {name}, which bridge do you like best?'),
      },
      {
        kind: 'reply',
        to: 'paul',
        options: [
          english('I like old stone bridges best.'),
          english('I only like bridges made of chocolate.'),
          english('I have never seen a river or a bridge.'),
        ],
      },
      {
        kind: 'question',
        prompt: english('Where are Kim and Paul?'),
        options: [english('At a railway station'), english('At an airport'), english('At a hotel pool')],
      },
      {
        kind: 'question',
        prompt: english('Why does Kim open the wrong suitcase?'),
        options: [
          english('Both suitcases are red and look the same.'),
          english('Paul puts his suitcase in her bag.'),
          english('She lost her ticket and took another bag.'),
        ],
      },
      {
        kind: 'question',
        prompt: english("What is inside Paul's suitcase?"),
        options: [
          english('A grey jacket and a book about bridges'),
          english('A cat and a teacup'),
          english("Kim's headphones"),
        ],
      },
      {
        kind: 'question',
        prompt: english('What do the two suitcases have in common?'),
        options: [english('The same colour and a scratch'), english('The same price tag'), english('The same old key')],
      },
      {
        kind: 'question',
        prompt: english('Why are they both going to Manchester?'),
        options: [
          english('To go to the same conference'),
          english('To visit the same cat'),
          english('To buy new suitcases'),
        ],
      },
    ],
  },
  {
    id: 'a2-english-kite-wind',
    level: 'a2',
    scene: 'beach',
    cast: ['jana', 'leo'],
    languages: ['en'],
    title: english('The Kite and the Wind'),
    beats: [
      {
        kind: 'narration',
        text: english('Jana got a new kite for her birthday. On Saturday she takes it to the beach with Leo.'),
      },
      {
        kind: 'line',
        speaker: 'jana',
        mood: 'happy',
        text: english('Look, Leo! It is red and yellow with a long blue tail.'),
      },
      { kind: 'line', speaker: 'leo', text: english('It looks great. Let us try it now.') },
      {
        kind: 'narration',
        text: english('Jana runs along the sand, but the kite stays on the ground. There is almost no wind.'),
      },
      {
        kind: 'line',
        speaker: 'jana',
        mood: 'sad',
        text: english('Oh no. It does not fly. Maybe the kite is broken.'),
      },
      {
        kind: 'narration',
        text: english(
          'Leo looks at the sky and then at the water. He points to small waves and the flags near the café.',
        ),
      },
      {
        kind: 'line',
        speaker: 'leo',
        text: english('The kite is fine. The wind is just too weak. We must wait a little.'),
      },
      { kind: 'line', speaker: 'jana', text: english('Okay. What can we do while we wait?') },
      {
        kind: 'narration',
        text: english(
          'They collect shells and drink lemonade. After twenty minutes, the flags begin to move. A cool wind comes from the sea.',
        ),
      },
      { kind: 'line', speaker: 'leo', mood: 'happy', text: english('Now! Run slowly and let the string go.') },
      {
        kind: 'narration',
        text: english(
          'Jana runs. The kite lifts into the air, turns once and climbs above the beach. The blue tail dances behind it.',
        ),
      },
      { kind: 'line', speaker: 'jana', mood: 'happy', text: english('It is flying! Leo, look how high it is!') },
      { kind: 'line', speaker: 'leo', text: english('Hold the string tightly. The wind is getting stronger.') },
      {
        kind: 'narration',
        text: english(
          "Suddenly a big wave rolls onto the beach. Leo's hat flies into the air. He catches it with one hand and laughs.",
        ),
      },
      { kind: 'line', speaker: 'leo', text: english('{name}, have you ever flown a kite by the sea?') },
      {
        kind: 'reply',
        to: 'leo',
        options: [
          english('Yes, once at a lake near my village.'),
          english('No, I always fly a dictionary.'),
          english('Yes, I flew a kite to the moon yesterday.'),
        ],
      },
      {
        kind: 'question',
        prompt: english('What did Jana get for her birthday?'),
        options: [english('A kite'), english('A bicycle'), english('A football')],
      },
      {
        kind: 'question',
        prompt: english('Why does the kite not fly at first?'),
        options: [english('There is almost no wind.'), english('The string is red.'), english('Leo is holding it.')],
      },
      {
        kind: 'question',
        prompt: english('What tells them the wind is coming?'),
        options: [
          english('The flags near the café move.'),
          english('The water turns black.'),
          english('The sun goes down.'),
        ],
      },
      {
        kind: 'question',
        prompt: english("What happens to Leo's hat?"),
        options: [
          english('The wind blows it into the air.'),
          english('Jana puts it in the kite.'),
          english('A bird takes it away.'),
        ],
      },
      {
        kind: 'question',
        prompt: english('How does Jana feel at the end?'),
        options: [english('Happy and excited'), english('Angry with Leo'), english('Afraid of the sea')],
      },
    ],
  },
  {
    id: 'a2-english-soup-swap',
    level: 'a2',
    scene: 'home',
    cast: ['mia', 'ali'],
    languages: ['en'],
    title: english('The Soup Swap'),
    beats: [
      {
        kind: 'narration',
        text: english('Mia wants to cook tomato soup for dinner. She has onions, garlic and pasta, but no tomatoes.'),
      },
      { kind: 'line', speaker: 'mia', text: english('I cannot cook tomato soup without tomatoes.') },
      { kind: 'line', speaker: 'ali', text: english('Good evening, Mia! I am on my way to my shop. What is wrong?') },
      {
        kind: 'line',
        speaker: 'mia',
        text: english('I want to make soup, but the shop is closed and I have no tomatoes.'),
      },
      {
        kind: 'narration',
        text: english(
          "Ali smiles and points to a box in his bicycle basket. It is full of tomatoes from his family's garden.",
        ),
      },
      {
        kind: 'line',
        speaker: 'ali',
        mood: 'happy',
        text: english('Here, take six of these. They are sweet and very red.'),
      },
      {
        kind: 'line',
        speaker: 'mia',
        mood: 'surprised',
        text: english('Thank you! But please let me give you something for them.'),
      },
      {
        kind: 'line',
        speaker: 'ali',
        text: english('Can you teach me how to make your soup? I only know curry and flatbread.'),
      },
      { kind: 'line', speaker: 'mia', text: english('Of course! Then let us swap recipes.') },
      {
        kind: 'narration',
        text: english(
          "They sit at Mia's kitchen table. Ali writes his recipe for flatbread on a yellow card. Mia draws a tomato on a blue card and writes the steps for soup.",
        ),
      },
      {
        kind: 'line',
        speaker: 'ali',
        text: english('First, cook the onions slowly. Then add the tomatoes and a little salt.'),
      },
      {
        kind: 'line',
        speaker: 'mia',
        text: english('And do not forget the garlic! It makes everything taste warm and rich.'),
      },
      {
        kind: 'narration',
        text: english(
          'The soup is ready in half an hour. Mia puts two bowls on the table and gives Ali a bag of apples.',
        ),
      },
      {
        kind: 'line',
        speaker: 'ali',
        mood: 'happy',
        text: english('Mmm! That is the best soup I have had for months. {name}, what is your favourite soup?'),
      },
      {
        kind: 'reply',
        to: 'ali',
        options: [
          english('I love pumpkin soup with bread.'),
          english('I do not like soup; I drink only stones.'),
          english('My favourite soup is made of old newspapers.'),
        ],
      },
      {
        kind: 'question',
        prompt: english('Why can Mia not make tomato soup?'),
        options: [
          english('She has no tomatoes.'),
          english('She does not have a kitchen.'),
          english('Ali took her onions.'),
        ],
      },
      {
        kind: 'question',
        prompt: english('What does Ali give Mia?'),
        options: [
          english("Six tomatoes from his family's garden"),
          english('A box of curry and rice'),
          english('A new soup pot'),
        ],
      },
      {
        kind: 'question',
        prompt: english('What does Ali want in return?'),
        options: [english("To learn Mia's soup recipe"), english('A bowl made of gold'), english("Mia's bicycle")],
      },
      {
        kind: 'question',
        prompt: english('What do they agree to do?'),
        options: [english('Swap recipes'), english('Close the kitchen'), english('Go to the cinema')],
      },
      {
        kind: 'question',
        prompt: english('What does Ali think of the soup?'),
        options: [
          english('It is the best he has had in months.'),
          english('It is too cold to eat.'),
          english('It tastes like apples.'),
        ],
      },
    ],
  },
  {
    id: 'a2-english-old-map',
    level: 'a2',
    scene: 'library',
    cast: ['mia', 'paul'],
    languages: ['en'],
    title: english('The Map in the Book'),
    beats: [
      {
        kind: 'narration',
        text: english(
          'Mia is studying in the old library. She opens a thick book about the city and a yellow paper falls out.',
        ),
      },
      { kind: 'line', speaker: 'mia', mood: 'curious', text: english('Paul, look at this. It is a hand-drawn map!') },
      {
        kind: 'line',
        speaker: 'paul',
        text: english('Interesting. It shows the library, the fountain and a small tree.'),
      },
      {
        kind: 'narration',
        text: english('The paper is older than the book. There are three words at the bottom: "Where stories rest."'),
      },
      {
        kind: 'line',
        speaker: 'mia',
        text: english('Stories rest in books, right? Maybe there is another part of the library.'),
      },
      {
        kind: 'line',
        speaker: 'paul',
        text: english('The map has an X behind the reading room. Let us ask the librarian.'),
      },
      {
        kind: 'narration',
        text: english(
          'The librarian smiles. She says there is a small room behind the reading room. It was closed for cleaning last year.',
        ),
      },
      { kind: 'line', speaker: 'paul', mood: 'happy', text: english('Can we look inside? We found a map in a book.') },
      { kind: 'line', speaker: 'mia', text: english('It has an X and the words "Where stories rest".') },
      {
        kind: 'narration',
        text: english(
          'The librarian gives them a key. Behind the reading room there is a narrow room with shelves from the floor to the ceiling.',
        ),
      },
      {
        kind: 'line',
        speaker: 'mia',
        mood: 'surprised',
        text: english('Wow! These are books about the city from a hundred years ago.'),
      },
      {
        kind: 'line',
        speaker: 'paul',
        text: english('And look! The small tree on the map is here. There is a box under it.'),
      },
      {
        kind: 'narration',
        text: english(
          'Inside the box they find old postcards, a pressed flower and a note: "For the next curious reader. Keep the stories alive."',
        ),
      },
      {
        kind: 'line',
        speaker: 'mia',
        text: english('{name}, if you found a secret box in a library, what would you like inside?'),
      },
      {
        kind: 'reply',
        to: 'mia',
        options: [
          english('Maybe a letter from a traveller.'),
          english('A shopping list for potatoes.'),
          english('Nothing; boxes are always empty.'),
        ],
      },
      {
        kind: 'narration',
        text: english(
          'Mia puts the note back and draws a small star on the map. Now the next reader can find the room too.',
        ),
      },
      {
        kind: 'question',
        prompt: english('What falls out of the book?'),
        options: [english('A yellow paper map'), english('A train ticket'), english('A photograph of Paul')],
      },
      {
        kind: 'question',
        prompt: english('What words are on the map?'),
        options: [english('"Where stories rest"'), english('"Close the windows"'), english('"Bread is ready"')],
      },
      {
        kind: 'question',
        prompt: english('Where does the X point?'),
        options: [english('Behind the reading room'), english('Outside the station'), english('Under the fountain')],
      },
      {
        kind: 'question',
        prompt: english('What is in the narrow room?'),
        options: [english('Old books about the city'), english('A car and a bicycle'), english('Only chairs and cups')],
      },
      {
        kind: 'question',
        prompt: english('What do they find in the box?'),
        options: [
          english('Postcards, a flower and a note'),
          english('A key and a map of Spain'),
          english('Coffee and biscuits'),
        ],
      },
    ],
  },
  {
    id: 'a2-english-farm-morning',
    level: 'a2',
    scene: 'farm',
    cast: ['mia', 'fritz'],
    languages: ['en'],
    title: english('Morning at the Farm'),
    beats: [
      {
        kind: 'narration',
        text: english("Mia visits Fritz's farm early in the morning. The grass is wet and the air smells fresh."),
      },
      {
        kind: 'line',
        speaker: 'fritz',
        mood: 'happy',
        text: english('Good morning, Mia! The cows are already waiting for their breakfast.'),
      },
      { kind: 'line', speaker: 'mia', text: english('Morning, Fritz! What can I do first?') },
      { kind: 'line', speaker: 'fritz', text: english('You can give the chickens their food and collect the eggs.') },
      {
        kind: 'narration',
        text: english('Mia takes a small bucket and walks to the chicken house. The chickens run to her feet.'),
      },
      {
        kind: 'line',
        speaker: 'mia',
        mood: 'happy',
        text: english('They are so fast! Good morning, little chickens.'),
      },
      {
        kind: 'narration',
        text: english('She finds five eggs in the straw. One is still warm. Then she hears a loud noise behind her.'),
      },
      { kind: 'line', speaker: 'fritz', text: english('Muh! Sorry, that was Berta. She wants to say hello.') },
      { kind: 'line', speaker: 'mia', mood: 'surprised', text: english('She is much bigger than I remembered!') },
      {
        kind: 'narration',
        text: english('Fritz shows Mia how to brush the cow. Berta closes her eyes and stands very still.'),
      },
      {
        kind: 'line',
        speaker: 'fritz',
        text: english('Animals know when people are calm. Now look at the sky. Do you see those grey clouds?'),
      },
      { kind: 'line', speaker: 'mia', text: english('Yes. Will it rain this afternoon?') },
      { kind: 'line', speaker: 'fritz', text: english('I think so. We should bring the dry hay inside before lunch.') },
      {
        kind: 'narration',
        text: english('Mia helps carry the hay. They finish just as the first drops begin to fall.'),
      },
      { kind: 'line', speaker: 'fritz', text: english('Perfect timing! {name}, do you like farm animals?') },
      {
        kind: 'reply',
        to: 'fritz',
        options: [
          english('Yes, I like horses and chickens.'),
          english('No, I think cows are made of wood.'),
          english('I only like animals that can cook soup.'),
        ],
      },
      {
        kind: 'question',
        prompt: english('When does Mia visit the farm?'),
        options: [english('Early in the morning'), english('At midnight'), english('Late on Sunday evening')],
      },
      {
        kind: 'question',
        prompt: english('What does Fritz ask Mia to collect?'),
        options: [english('Eggs'), english('Milk and cheese'), english('Apples and bread')],
      },
      {
        kind: 'question',
        prompt: english('How many eggs does Mia find?'),
        options: [english('Five'), english('Two'), english('Twelve')],
      },
      {
        kind: 'question',
        prompt: english('What do Fritz and Mia do before lunch?'),
        options: [english('Bring the dry hay inside'), english('Wash the chickens'), english('Build a new house')],
      },
      {
        kind: 'question',
        prompt: english('What happens when they finish?'),
        options: [
          english('It starts to rain.'),
          english('The sun becomes very hot.'),
          english('The cows go to sleep.'),
        ],
      },
    ],
  },
  {
    id: 'b1-english-bike-club',
    level: 'b1',
    scene: 'workshop',
    cast: ['robert', 'jana'],
    languages: ['en'],
    title: english('The Bicycle Club'),
    beats: [
      {
        kind: 'narration',
        text: english(
          'Every Wednesday evening, the old workshop behind the station opens its doors. Robert and a small group of volunteers repair bicycles for people who cannot afford a repair shop.',
        ),
      },
      {
        kind: 'line',
        speaker: 'jana',
        mood: 'happy',
        text: english('Robert, look at this blue bike. Someone left it outside the library for three weeks.'),
      },
      {
        kind: 'line',
        speaker: 'robert',
        text: english('The tyres are flat and the chain is rusty. But the frame is good. We can fix it.'),
      },
      {
        kind: 'narration',
        text: english(
          'Jana is an apprentice at a software company, but on Wednesdays she becomes a bicycle mechanic. She has learned to change a brake cable and to true a wheel.',
        ),
      },
      {
        kind: 'line',
        speaker: 'jana',
        text: english('We have already repaired eleven bikes this month. This one will be number twelve.'),
      },
      {
        kind: 'line',
        speaker: 'robert',
        text: english('Do you remember the first bike you repaired? You were afraid of the brakes.'),
      },
      {
        kind: 'line',
        speaker: 'jana',
        mood: 'laughing',
        text: english('I was not afraid. I simply did not want to fly over the handlebars!'),
      },
      {
        kind: 'narration',
        text: english(
          'A woman in a yellow jacket enters with a girl called Nour. They are new in the neighbourhood and Nour needs a bicycle for school.',
        ),
      },
      {
        kind: 'line',
        speaker: 'robert',
        text: english('This blue one should be ready in an hour. Nour, would you like to help?'),
      },
      { kind: 'line', speaker: 'jana', text: english('You can clean the bell. It has not been used for a long time.') },
      {
        kind: 'narration',
        text: english(
          'Nour polishes the bell until it shines. When she rings it, the sound fills the workshop and everybody laughs.',
        ),
      },
      {
        kind: 'line',
        speaker: 'jana',
        text: english('It sounds like a small church bell! Now try the seat. Is it too high?'),
      },
      {
        kind: 'line',
        speaker: 'robert',
        text: english('The seat is fine, but you must always wear a helmet. Safety comes before style.'),
      },
      {
        kind: 'narration',
        text: english(
          'An hour later, Nour rides in circles around the workshop yard. She has not stopped smiling, and her mother takes a photo for the family.',
        ),
      },
      { kind: 'line', speaker: 'jana', text: english('{name}, do you still ride a bicycle?') },
      {
        kind: 'reply',
        to: 'jana',
        options: [
          english('Yes, I ride to work every morning.'),
          english('No, I travel everywhere by submarine.'),
          english('I sold my bicycle to a talking goat.'),
        ],
      },
      {
        kind: 'question',
        prompt: english('What happens in the workshop every Wednesday?'),
        options: [
          english('Volunteers repair bicycles for people who need help.'),
          english('People sell new cars.'),
          english('Children bake bread for the station.'),
        ],
      },
      {
        kind: 'question',
        prompt: english('What needs to be repaired on the blue bicycle?'),
        options: [
          english('The tyres and the chain'),
          english('The roof and the windows'),
          english('The bell and the helmet'),
        ],
      },
      {
        kind: 'question',
        prompt: english('Why does Nour need a bicycle?'),
        options: [english('To go to school'), english('To sell flowers'), english('To fly to Manchester')],
      },
      {
        kind: 'question',
        prompt: english('What does Nour do in the workshop?'),
        options: [
          english('She cleans the bell.'),
          english('She paints the wall.'),
          english("She washes Robert's car."),
        ],
      },
      {
        kind: 'question',
        prompt: english('What rule does Robert mention?'),
        options: [english('Always wear a helmet.'), english('Never ring a bell.'), english('Always ride at night.')],
      },
    ],
  },
  {
    id: 'b1-english-corner-plot',
    level: 'b1',
    scene: 'park',
    cast: ['sabine', 'leo'],
    languages: ['en'],
    title: english('The Corner Plot'),
    beats: [
      {
        kind: 'narration',
        text: english(
          'The corner plot near the park has been empty for years. There is only gravel, an old bench and a lot of broken glass.',
        ),
      },
      {
        kind: 'line',
        speaker: 'sabine',
        mood: 'happy',
        text: english('Imagine a community garden here: tomatoes, beans and a small herb bed.'),
      },
      {
        kind: 'line',
        speaker: 'leo',
        text: english('Many neighbours would rather have parking spaces. They say the streets are already too full.'),
      },
      { kind: 'line', speaker: 'sabine', text: english('But parking does not cool the street in summer. Trees do.') },
      {
        kind: 'narration',
        text: english(
          'Sabine and Leo put a large map on the old bench. They draw two plans: one for ten parking spaces and one for raised garden beds, a bench with shade and a rainwater tank.',
        ),
      },
      {
        kind: 'line',
        speaker: 'leo',
        text: english(
          'If we invite the local school, the children could grow vegetables and learn where food comes from.',
        ),
      },
      {
        kind: 'line',
        speaker: 'sabine',
        text: english('And if the garden is too dry in July, the rainwater tank will help us.'),
      },
      {
        kind: 'narration',
        text: english(
          'On Thursday evening, more than thirty people meet at the park. Some bring photos of parking problems; others bring seeds and biscuits.',
        ),
      },
      {
        kind: 'line',
        speaker: 'leo',
        text: english('Thank you all for coming. Please listen first, then we will vote.'),
      },
      {
        kind: 'line',
        speaker: 'sabine',
        text: english('We are not here to fight. We want a corner that is useful for everyone.'),
      },
      {
        kind: 'narration',
        text: english(
          'An older man says that his daughter visits every weekend, but she cannot find a place to park. A mother replies that her children have nowhere green to play.',
        ),
      },
      {
        kind: 'line',
        speaker: 'leo',
        text: english('What if we combine the ideas? Keep five parking spaces and make the rest a garden with a path.'),
      },
      {
        kind: 'narration',
        text: english(
          'The crowd becomes quiet. Then people begin to nod. The owner of the bakery offers to donate compost, and the bicycle shop promises a new rack.',
        ),
      },
      {
        kind: 'line',
        speaker: 'sabine',
        mood: 'happy',
        text: english('Then let us meet again on Saturday morning with shovels and gloves.'),
      },
      { kind: 'line', speaker: 'leo', text: english('{name}, what would you plant in our garden?') },
      {
        kind: 'reply',
        to: 'leo',
        options: [
          english('I would plant herbs and sunflowers.'),
          english('I would plant plastic chairs.'),
          english('I do not plant anything except old batteries.'),
        ],
      },
      {
        kind: 'question',
        prompt: english('What is the corner plot like at the beginning?'),
        options: [
          english('Empty and full of gravel and broken glass'),
          english('Full of flowers and tomatoes'),
          english('A new parking garage'),
        ],
      },
      {
        kind: 'question',
        prompt: english('What do Sabine and Leo want to build?'),
        options: [english('A community garden'), english('A shopping centre'), english('A swimming pool')],
      },
      {
        kind: 'question',
        prompt: english('What do some neighbours want instead?'),
        options: [english('Parking spaces'), english('A cinema'), english('A train station')],
      },
      {
        kind: 'question',
        prompt: english('What compromise do they find?'),
        options: [
          english('Five parking spaces and a garden with a path'),
          english('No garden and no parking'),
          english('A garden only for the bakery'),
        ],
      },
      {
        kind: 'question',
        prompt: english('What will the neighbours bring on Saturday?'),
        options: [english('Shovels and gloves'), english('Cars and fuel'), english('Bikes and suitcases')],
      },
    ],
  },
  {
    id: 'b1-english-violin-bridge',
    level: 'b1',
    scene: 'cologne',
    cast: ['paul', 'kim'],
    languages: ['en'],
    title: english('The Violin on the Bridge'),
    beats: [
      {
        kind: 'narration',
        text: english(
          'Kim hurries across the old bridge in Cologne. The wind is cold and she is late for a meeting, but she stops when she hears a violin.',
        ),
      },
      {
        kind: 'narration',
        text: english(
          'Under the lamppost, a man in a grey coat plays a slow melody. His violin case lies open on the ground, with a few coins and a postcard.',
        ),
      },
      { kind: 'line', speaker: 'kim', text: english('That sounds like a song my grandfather used to play.') },
      {
        kind: 'line',
        speaker: 'paul',
        text: english(
          'It is an old folk song from the north. I learned it from a sailor who had no money for a ticket home.',
        ),
      },
      { kind: 'line', speaker: 'kim', text: english('Is music your job, or do you play here for fun?') },
      {
        kind: 'line',
        speaker: 'paul',
        text: english(
          'I teach music at a school, but on Fridays I play on this bridge. The bridge is my second classroom.',
        ),
      },
      {
        kind: 'narration',
        text: english(
          'Kim reads the postcard in the case. It shows a lighthouse and a short message: "Thank you for the song. My son finally slept."',
        ),
      },
      { kind: 'line', speaker: 'kim', text: english('People leave you notes?') },
      {
        kind: 'line',
        speaker: 'paul',
        mood: 'happy',
        text: english('Sometimes. A coin buys coffee, but a note tells me that the music means something.'),
      },
      {
        kind: 'narration',
        text: english(
          'He begins another piece. This time a little theme from a film that Kim knows from her childhood. She hums along before she can stop herself.',
        ),
      },
      { kind: 'line', speaker: 'paul', text: english('You know it! Do you play an instrument?') },
      {
        kind: 'line',
        speaker: 'kim',
        text: english('I played the recorder at school, but I stopped when my teacher said I was too loud.'),
      },
      {
        kind: 'line',
        speaker: 'paul',
        text: english('Practising is never too loud on a bridge. The river takes the sound away.'),
      },
      {
        kind: 'narration',
        text: english(
          'Kim puts a note in the case and writes her favourite song on the back. Paul reads it and smiles. Before she leaves, he plays the first line of it.',
        ),
      },
      { kind: 'line', speaker: 'paul', text: english('{name}, which song would you like to hear on a bridge?') },
      {
        kind: 'reply',
        to: 'paul',
        options: [
          english('Something quiet that reminds me of home.'),
          english('Only the sound of my alarm clock.'),
          english('A song made of car horns, please.'),
        ],
      },
      {
        kind: 'question',
        prompt: english('Why does Kim stop on the bridge?'),
        options: [
          english('She hears a violin.'),
          english('She finds a lost umbrella.'),
          english('She meets her grandfather.'),
        ],
      },
      {
        kind: 'question',
        prompt: english('What does Paul do on Fridays?'),
        options: [
          english('He plays music on the bridge.'),
          english('He works in a bakery.'),
          english('He sails a boat to England.'),
        ],
      },
      {
        kind: 'question',
        prompt: english('What is in the violin case?'),
        options: [english('Coins and a postcard'), english('A passport and a book'), english('A sandwich and a hat')],
      },
      {
        kind: 'question',
        prompt: english('What did Kim play at school?'),
        options: [english('The recorder'), english('The violin'), english('The drums')],
      },
      {
        kind: 'question',
        prompt: english('What does Paul play before Kim leaves?'),
        options: [
          english('The first line of her favourite song'),
          english('A sad song about socks'),
          english('Nothing, because it starts to rain'),
        ],
      },
    ],
  },
  {
    id: 'b1-english-harbour-day',
    level: 'b1',
    scene: 'hamburg',
    cast: ['mia', 'tom', 'sabine'],
    languages: ['en'],
    title: english('Harbour Day'),
    beats: [
      {
        kind: 'narration',
        text: english(
          'The harbour festival in Hamburg is always busy. Mia, Tom and Sabine share a small stall near the water to sell homemade cakes and apple juice.',
        ),
      },
      {
        kind: 'line',
        speaker: 'sabine',
        mood: 'happy',
        text: english('We have sold half the cakes already! The chocolate ones are nearly gone.'),
      },
      {
        kind: 'line',
        speaker: 'tom',
        text: english('Good. But look at the sky over the harbour. The clouds are very dark.'),
      },
      { kind: 'line', speaker: 'mia', text: english('The radio said there will be a storm this afternoon.') },
      {
        kind: 'line',
        speaker: 'sabine',
        text: english('Then we have to decide: stay here or move to the old warehouse across the square?'),
      },
      {
        kind: 'narration',
        text: english(
          'Tom looks at the wooden stall. The wind is getting stronger and the paper tablecloth begins to lift at the corners.',
        ),
      },
      {
        kind: 'line',
        speaker: 'tom',
        text: english('If we stay, the cakes will be wet in five minutes. Let us carry everything to the warehouse.'),
      },
      { kind: 'line', speaker: 'mia', text: english('I will take the juice bottles, and you take the cake boxes.') },
      {
        kind: 'narration',
        text: english(
          'They move quickly. Sabine carries the cash box, Tom takes the cakes and Mia protects the glasses with a big umbrella. A few customers help carry the chairs.',
        ),
      },
      { kind: 'line', speaker: 'sabine', text: english('Thank you so much! We could not have moved the stall alone.') },
      {
        kind: 'narration',
        text: english(
          'Inside the old warehouse it smells of coffee and rain. The storm hits the windows, but the little stall is warm and dry. More people come inside to escape the weather.',
        ),
      },
      {
        kind: 'line',
        speaker: 'mia',
        mood: 'happy',
        text: english('Look at the line! We are going to sell all the remaining cakes today.'),
      },
      {
        kind: 'line',
        speaker: 'tom',
        mood: 'laughing',
        text: english('Next year we will bring a tent with solid walls and a small lifeboat.'),
      },
      { kind: 'line', speaker: 'sabine', text: english('{name}, what is the best weather for a festival?') },
      {
        kind: 'reply',
        to: 'sabine',
        options: [
          english('A warm day with a little breeze.'),
          english('A hurricane and zero visibility.'),
          english('Three metres of snow and no cake.'),
        ],
      },
      {
        kind: 'question',
        prompt: english('What are Mia, Tom and Sabine selling?'),
        options: [english('Cakes and apple juice'), english('Books and newspapers'), english('Hats and raincoats')],
      },
      {
        kind: 'question',
        prompt: english('Why do they decide to move the stall?'),
        options: [
          english('A storm is coming.'),
          english('The cakes are too expensive.'),
          english('The warehouse is their shop.'),
        ],
      },
      {
        kind: 'question',
        prompt: english('Who helps them carry the chairs?'),
        options: [english('Some customers'), english('The harbour police'), english('Nobody at all')],
      },
      {
        kind: 'question',
        prompt: english('What happens when they are inside the warehouse?'),
        options: [
          english('More people come in and they sell the rest of the cakes.'),
          english('The rain stops at once.'),
          english('They leave the cakes outside.'),
        ],
      },
      {
        kind: 'question',
        prompt: english('What does Tom suggest for next year?'),
        options: [
          english('A tent with solid walls and a small lifeboat'),
          english('To cancel the festival forever'),
          english('To sell only empty plates'),
        ],
      },
    ],
  },
  {
    id: 'b1-english-night-train',
    level: 'b1',
    scene: 'station',
    cast: ['oma', 'leo'],
    languages: ['en'],
    title: english('The Night Train North'),
    beats: [
      {
        kind: 'narration',
        text: english(
          'Oma and Leo are going to the north of Scotland on the night train. They have a small compartment with two beds, a window and a little table.',
        ),
      },
      { kind: 'line', speaker: 'leo', text: english('Oma, have you ever slept on a train before?') },
      {
        kind: 'line',
        speaker: 'oma',
        mood: 'happy',
        text: english(
          'Once, when I was very young. I remember the sound of the wheels and the blinking lights outside.',
        ),
      },
      {
        kind: 'narration',
        text: english(
          'The train is late. The station announcement says they have to wait forty minutes because of an obstacle on the track.',
        ),
      },
      { kind: 'line', speaker: 'leo', text: english('Forty minutes! What shall we do?') },
      {
        kind: 'line',
        speaker: 'oma',
        text: english('We can drink tea from my flask and I can tell you a story about your grandfather.'),
      },
      {
        kind: 'line',
        speaker: 'leo',
        mood: 'curious',
        text: english('The story about the lost map and the wrong island?'),
      },
      {
        kind: 'line',
        speaker: 'oma',
        mood: 'laughing',
        text: english('Yes, that one. He was sure the island was on the left, and it was on the right.'),
      },
      {
        kind: 'narration',
        text: english(
          'Oma pours the tea. It is hot and sweet. Leo listens while the station clock ticks slowly and other passengers walk past with suitcases.',
        ),
      },
      { kind: 'line', speaker: 'leo', text: english('I did not know that he had worked on a fishing boat.') },
      {
        kind: 'line',
        speaker: 'oma',
        text: english('He only worked there for one summer, but he talked about it for fifty years.'),
      },
      {
        kind: 'narration',
        text: english(
          'Finally the train starts to move. The lights of the station slide away. Oma opens the window a little and the night air smells of rain and fresh fields.',
        ),
      },
      { kind: 'line', speaker: 'leo', text: english('The bed looks narrow. Is it comfortable?') },
      {
        kind: 'line',
        speaker: 'oma',
        text: english('Try it. If you fall out, the floor is soft and I will not laugh too loudly.'),
      },
      {
        kind: 'narration',
        text: english(
          'Leo lies down and looks at the dark sky. The train rocks gently. In the morning, they will wake up among hills and sheep.',
        ),
      },
      { kind: 'line', speaker: 'oma', text: english('{name}, would you like to travel north by night train one day?') },
      {
        kind: 'reply',
        to: 'oma',
        options: [
          english('Yes, I would love to wake up in the mountains.'),
          english('No, I only travel by lift.'),
          english('I prefer to sleep on a unicycle.'),
        ],
      },
      {
        kind: 'question',
        prompt: english('Where are Oma and Leo travelling?'),
        options: [
          english('To the north of Scotland'),
          english('To the south of Spain'),
          english('To the centre of London'),
        ],
      },
      {
        kind: 'question',
        prompt: english('Why is the train late?'),
        options: [
          english('There is an obstacle on the track.'),
          english('The driver is sleeping.'),
          english('Oma lost the tickets.'),
        ],
      },
      {
        kind: 'question',
        prompt: english('What do they drink while they wait?'),
        options: [english("Tea from Oma's flask"), english('Cold lemonade'), english('Coffee from the driver')],
      },
      {
        kind: 'question',
        prompt: english('What story does Oma tell?'),
        options: [
          english("A story about Leo's grandfather and the wrong island"),
          english('A story about a train without wheels'),
          english('A story about a cat in Paris'),
        ],
      },
      {
        kind: 'question',
        prompt: english('What will they see in the morning?'),
        options: [english('Hills and sheep'), english('A desert and camels'), english('A city of glass towers')],
      },
    ],
  },
  {
    id: 'b2-english-four-day-week',
    level: 'b2',
    scene: 'office',
    cast: ['sabine', 'simon', 'jana'],
    languages: ['en'],
    title: english('The Four-Day Week'),
    beats: [
      {
        kind: 'narration',
        text: english(
          'The software company in the glass building has decided to test a four-day week for six months. The employees will receive the same salary, but they must finish the same amount of work.',
        ),
      },
      {
        kind: 'line',
        speaker: 'simon',
        mood: 'curious',
        text: english(
          'I have read the report from the British pilot. Most companies kept their productivity, and sick days fell by two thirds.',
        ),
      },
      {
        kind: 'line',
        speaker: 'sabine',
        text: english('That sounds promising, but our clients call on Fridays. Someone has to be available.'),
      },
      {
        kind: 'line',
        speaker: 'jana',
        text: english('We could rotate the free day, so the office is never completely closed.'),
      },
      {
        kind: 'narration',
        text: english(
          'During the first month, the team measures how many meetings it holds. It turns out that half of the meetings could have been a short message.',
        ),
      },
      {
        kind: 'line',
        speaker: 'simon',
        text: english('If we cancel half of the meetings, we will save more than four hours a week.'),
      },
      {
        kind: 'line',
        speaker: 'sabine',
        text: english(
          'But not every conversation can be replaced by a message. Some problems are solved faster over coffee.',
        ),
      },
      {
        kind: 'line',
        speaker: 'jana',
        mood: 'happy',
        text: english('True. Our Wednesday morning coffee has produced three of our best ideas this year.'),
      },
      {
        kind: 'narration',
        text: english(
          'After three months, the results are mixed but interesting. Deadlines are met, and the number of unfinished tasks has not increased. However, two junior employees say they feel isolated on their free day.',
        ),
      },
      {
        kind: 'line',
        speaker: 'sabine',
        text: english('That is a fair point. We should make sure that everyone has a buddy on the same day off.'),
      },
      {
        kind: 'line',
        speaker: 'simon',
        text: english('And we must be honest about the extra hours some of us worked during the first weeks.'),
      },
      {
        kind: 'line',
        speaker: 'jana',
        text: english(
          "I worked two evenings because I wanted to prove that the idea was working. That was my choice, not the company's rule.",
        ),
      },
      {
        kind: 'narration',
        text: english(
          'At the end of the pilot, the team votes. Most people want to continue, but they also agree to review the workload every quarter. Nobody will be asked to answer emails on their day off.',
        ),
      },
      {
        kind: 'line',
        speaker: 'simon',
        text: english(
          'It seems we have learned that fewer days do not mean less thinking. They mean more focused thinking.',
        ),
      },
      {
        kind: 'line',
        speaker: 'sabine',
        text: english('{name}, would you prefer a four-day week with longer days, or five shorter days?'),
      },
      {
        kind: 'reply',
        to: 'sabine',
        options: [
          english('I would try four longer days for a while.'),
          english('I would prefer seven days of meetings.'),
          english('I cannot decide without asking my goldfish.'),
        ],
      },
      {
        kind: 'question',
        prompt: english('What is the company testing?'),
        options: [
          english('A four-day week with the same salary and workload'),
          english('A shorter salary with five working days'),
          english('A move to another city'),
        ],
      },
      {
        kind: 'question',
        prompt: english('What does the British pilot show according to Simon?'),
        options: [
          english('Productivity stayed stable and sick days fell.'),
          english('Nobody wanted to work on Mondays.'),
          english('Client calls doubled in number.'),
        ],
      },
      {
        kind: 'question',
        prompt: english('How does Jana solve the problem of Friday calls?'),
        options: [
          english('The team rotates its free days.'),
          english('The office closes every Friday without notice.'),
          english('All clients must send letters.'),
        ],
      },
      {
        kind: 'question',
        prompt: english('What problem do two junior employees report?'),
        options: [
          english('They feel isolated on their free day.'),
          english('They cannot use their computers.'),
          english('Their salary was reduced.'),
        ],
      },
      {
        kind: 'question',
        prompt: english('What does Sabine propose as a solution?'),
        options: [
          english('A buddy should be free on the same day.'),
          english('Everyone should work on the free day.'),
          english('The company should cancel the coffee break.'),
        ],
      },
    ],
  },
  {
    id: 'b2-english-repair-cafe',
    level: 'b2',
    scene: 'workshop',
    cast: ['robert', 'mia'],
    languages: ['en'],
    title: english('The Repair Café'),
    beats: [
      {
        kind: 'narration',
        text: english(
          'The repair café takes place on the first Saturday of every month in the community hall. People bring broken lamps, radios, trousers and toasters, and volunteers try to give them a second life.',
        ),
      },
      {
        kind: 'line',
        speaker: 'mia',
        mood: 'happy',
        text: english(
          'Robert, I have brought my old toaster. It makes a strange noise and switches itself off after ten seconds.',
        ),
      },
      {
        kind: 'line',
        speaker: 'robert',
        text: english('Let me open it. Before you throw a toaster away, you should check the fuse and the switch.'),
      },
      {
        kind: 'narration',
        text: english(
          'Robert unscrews the base. Inside, a thin wire has melted. He explains that many appliances are designed to be difficult to repair.',
        ),
      },
      {
        kind: 'line',
        speaker: 'robert',
        text: english('This toaster is ten years old, but it was built to last. Only this one cable failed.'),
      },
      { kind: 'line', speaker: 'mia', text: english('Can we replace it?') },
      {
        kind: 'line',
        speaker: 'robert',
        text: english('Yes, if we find the right spare part. That is often the hardest step.'),
      },
      {
        kind: 'narration',
        text: english(
          'Mia searches a box of old cables. She finds one with the same thickness and length. Robert solders it in place, and Mia cleans the crumbs from the inside with a brush.',
        ),
      },
      {
        kind: 'line',
        speaker: 'mia',
        mood: 'curious',
        text: english('Why do people throw things away instead of fixing them?'),
      },
      {
        kind: 'line',
        speaker: 'robert',
        text: english(
          'A new toaster costs twelve euros. A repair shop would charge thirty, and the parts may take weeks to arrive.',
        ),
      },
      {
        kind: 'line',
        speaker: 'mia',
        text: english(
          'That is why the café is useful. Here, the repair is free, and the knowledge stays in the neighbourhood.',
        ),
      },
      {
        kind: 'line',
        speaker: 'robert',
        text: english('Exactly. We are not only fixing machines. We are teaching people how they work.'),
      },
      {
        kind: 'narration',
        text: english(
          'Mia plugs the toaster in and waits. After ten seconds it makes a quiet click, and two slices of bread turn golden brown. Everybody nearby claps.',
        ),
      },
      {
        kind: 'line',
        speaker: 'mia',
        mood: 'happy',
        text: english('It works better than before! I promise never to throw it away because of a bent cable.'),
      },
      { kind: 'line', speaker: 'robert', text: english('{name}, what would you like to learn to repair?') },
      {
        kind: 'reply',
        to: 'robert',
        options: [
          english('I would like to repair my headphones.'),
          english('I want to repair the weather.'),
          english('I prefer to break things on purpose.'),
        ],
      },
      {
        kind: 'question',
        prompt: english("What is wrong with Mia's toaster?"),
        options: [
          english('A thin wire has melted inside.'),
          english('It has no bread slots.'),
          english('It is full of water.'),
        ],
      },
      {
        kind: 'question',
        prompt: english('What does Robert say about the toaster?'),
        options: [english('It was built to last.'), english('It was made last week.'), english('It cannot be opened.')],
      },
      {
        kind: 'question',
        prompt: english('Why is repairing often difficult?'),
        options: [
          english('A repair shop can cost more than a new item.'),
          english('Spare parts are forbidden by law.'),
          english('Nobody knows how to use a screwdriver.'),
        ],
      },
      {
        kind: 'question',
        prompt: english('What does the repair café teach besides fixing things?'),
        options: [
          english('How machines work'),
          english('How to cook dinner'),
          english('How to buy expensive toasters'),
        ],
      },
      {
        kind: 'question',
        prompt: english('What happens at the end?'),
        options: [
          english('The toaster works and toasts bread.'),
          english('The toaster explodes.'),
          english('Mia takes it to a shop.'),
        ],
      },
    ],
  },
  {
    id: 'b2-english-cooling-city',
    level: 'b2',
    scene: 'town',
    cast: ['jana', 'leo'],
    languages: ['en'],
    title: english('Cooling the City'),
    beats: [
      {
        kind: 'narration',
        text: english(
          'The summer heat has been unbearable for three weeks. In the old town, the streets between the stone buildings are like an oven, and citizens are looking for shade.',
        ),
      },
      {
        kind: 'line',
        speaker: 'jana',
        text: english(
          'The city measured thirty-nine degrees in the market square yesterday. Three degrees higher than in the park.',
        ),
      },
      {
        kind: 'line',
        speaker: 'leo',
        text: english(
          'That difference is called the urban heat island effect. Concrete and asphalt store the heat and release it again at night.',
        ),
      },
      {
        kind: 'narration',
        text: english(
          'Jana and Leo are preparing a presentation for the city council. They have ideas: more trees, white roofs, awnings and places where water can flow.',
        ),
      },
      {
        kind: 'line',
        speaker: 'jana',
        text: english(
          'Planting trees is the most effective measure, but young trees need water for the first three summers.',
        ),
      },
      {
        kind: 'line',
        speaker: 'leo',
        text: english(
          'On the other hand, awnings are cheaper and can be installed next month. They protect windows from direct sun.',
        ),
      },
      {
        kind: 'line',
        speaker: 'jana',
        text: english(
          'What about the old parking area near the library? It could become a green space with benches and a fountain.',
        ),
      },
      {
        kind: 'line',
        speaker: 'leo',
        text: english('Some shop owners are worried they will lose customers if there is no parking.'),
      },
      {
        kind: 'narration',
        text: english(
          'At the council meeting, the atmosphere is tense. A shop owner says that his deliveries must continue, while a mother points out that the playground becomes unusable at three in the afternoon.',
        ),
      },
      {
        kind: 'line',
        speaker: 'jana',
        text: english(
          'If we keep the central square free of cars, the air will be cooler and cleaner. Studies from Seville have shown a drop of five degrees.',
        ),
      },
      {
        kind: 'line',
        speaker: 'leo',
        text: english(
          'The rain gardens were not explained clearly enough. They are not expensive ponds; they are planted hollows that hold water after heavy rain.',
        ),
      },
      {
        kind: 'narration',
        text: english(
          'The council asks for a small trial on one street. Trees will be planted in autumn, and awnings will be offered to shops at reduced cost. After one year, the temperatures will be compared.',
        ),
      },
      {
        kind: 'line',
        speaker: 'jana',
        mood: 'happy',
        text: english('A trial is better than waiting for a perfect plan. We can learn from the data and improve it.'),
      },
      {
        kind: 'line',
        speaker: 'leo',
        text: english('And the children in the school will help water the young trees. It is their city too.'),
      },
      { kind: 'line', speaker: 'jana', text: english('{name}, what would make your street cooler in summer?') },
      {
        kind: 'reply',
        to: 'jana',
        options: [
          english('More trees and places with cold water to drink.'),
          english('More cars running all afternoon.'),
          english('Higher walls and no windows.'),
        ],
      },
      {
        kind: 'question',
        prompt: english('Why is the market square hotter than the park?'),
        options: [
          english('Concrete stores heat and releases it slowly.'),
          english('The park has air conditioning.'),
          english('The market square is closer to the sun.'),
        ],
      },
      {
        kind: 'question',
        prompt: english('What are two measures mentioned by Jana and Leo?'),
        options: [
          english('Trees and awnings'),
          english('Fountains inside every building'),
          english('Closing all shops in summer'),
        ],
      },
      {
        kind: 'question',
        prompt: english('What concern do some shop owners raise?'),
        options: [
          english('They might lose customers without parking.'),
          english('They do not like trees because of birds.'),
          english('They cannot afford new roofs.'),
        ],
      },
      {
        kind: 'question',
        prompt: english('What does the council decide to do?'),
        options: [
          english('Start a one-year trial on one street.'),
          english('Do nothing until next decade.'),
          english('Ban all cars from the whole country.'),
        ],
      },
      {
        kind: 'question',
        prompt: english('How do the children contribute?'),
        options: [
          english('They water the young trees.'),
          english('They design the awnings.'),
          english('They measure the temperature at night.'),
        ],
      },
    ],
  },
  {
    id: 'b2-english-bookshop-corner',
    level: 'b2',
    scene: 'town',
    cast: ['oma', 'leo'],
    languages: ['en'],
    title: english('The Bookshop on the Corner'),
    beats: [
      {
        kind: 'narration',
        text: english(
          "The bookshop on the corner has been part of the town for fifty years. Its windows are full of novels, maps and children's books, and its wooden floor creaks softly.",
        ),
      },
      {
        kind: 'line',
        speaker: 'oma',
        text: english(
          'Leo, I have just heard the news. The owner wants to retire, and the rent will be raised by forty percent.',
        ),
      },
      {
        kind: 'line',
        speaker: 'leo',
        mood: 'worried',
        text: english(
          'If the rent rises, the shop will not survive. We cannot let another empty window appear in this street.',
        ),
      },
      {
        kind: 'line',
        speaker: 'oma',
        text: english(
          'The owner has offered to sell the shop to the community. We would need a cooperative and a loan from the bank.',
        ),
      },
      {
        kind: 'narration',
        text: english(
          'Oma and Leo call a meeting in the back room. They invite customers, teachers and local writers. Twenty people sit on small chairs between shelves of poetry and travel guides.',
        ),
      },
      {
        kind: 'line',
        speaker: 'leo',
        text: english(
          'We must calculate the costs honestly. Buying the building is expensive, but paying the new rent every month would be impossible.',
        ),
      },
      {
        kind: 'line',
        speaker: 'oma',
        text: english(
          'A cooperative can raise money by selling shares. Each member would pay a small amount and receive a discount in the shop.',
        ),
      },
      {
        kind: 'narration',
        text: english(
          'One customer asks what will happen to the online orders. Another suggests creating a small café in the corner where the old magazines are stored.',
        ),
      },
      {
        kind: 'line',
        speaker: 'leo',
        text: english(
          'I could build the website for the cooperative. We should also organise reading evenings and school visits.',
        ),
      },
      {
        kind: 'line',
        speaker: 'oma',
        text: english(
          "And we must keep the old wooden shelves. They are not just furniture; they are part of the town's memory.",
        ),
      },
      {
        kind: 'narration',
        text: english(
          'Within three months, the cooperative has sixty members and a plan. The bank approves the loan because the community has contributed almost half of the price.',
        ),
      },
      {
        kind: 'line',
        speaker: 'oma',
        mood: 'happy',
        text: english('The contract is signed! The bookshop belongs to the people who read in it.'),
      },
      {
        kind: 'line',
        speaker: 'leo',
        text: english(
          'We still have to work hard. A cooperative is not a fairy tale; it needs clear accounts and good coffee.',
        ),
      },
      {
        kind: 'narration',
        text: english(
          'On the first Saturday, children paint the shutters blue and a writer reads from her new novel. The old shop has not changed its books, only its future.',
        ),
      },
      { kind: 'line', speaker: 'oma', text: english('{name}, what would you put in the new café corner?') },
      {
        kind: 'reply',
        to: 'oma',
        options: [
          english('Comfortable chairs and a shelf of maps.'),
          english('A loud television and plastic flowers.'),
          english('Nothing; the corner should stay empty.'),
        ],
      },
      {
        kind: 'question',
        prompt: english('Why is the bookshop in danger?'),
        options: [
          english('The owner wants to retire and the rent will rise.'),
          english('Nobody wants to read books any more.'),
          english('The town wants to build a motorway.'),
        ],
      },
      {
        kind: 'question',
        prompt: english('What solution do Oma and Leo propose?'),
        options: [
          english('A community cooperative buys the shop.'),
          english('They close the shop and sell the books online.'),
          english('They move the shop to another country.'),
        ],
      },
      {
        kind: 'question',
        prompt: english('How can the cooperative raise money?'),
        options: [
          english('By selling shares to members.'),
          english('By selling the wooden shelves.'),
          english('By increasing the price of old magazines.'),
        ],
      },
      {
        kind: 'question',
        prompt: english('Why does the bank approve the loan?'),
        options: [
          english('The community has contributed almost half of the price.'),
          english('The shop has no customers.'),
          english('Oma is the bank director.'),
        ],
      },
      {
        kind: 'question',
        prompt: english('What do the children do on the first Saturday?'),
        options: [
          english('They paint the shutters blue.'),
          english('They bake bread for the bank.'),
          english('They move the shelves.'),
        ],
      },
    ],
  },
  {
    id: 'b2-english-night-ferry',
    level: 'b2',
    scene: 'beach',
    cast: ['paul', 'sabine', 'kumar'],
    languages: ['en'],
    title: english('Storm on the Night Ferry'),
    beats: [
      {
        kind: 'narration',
        text: english(
          "The last ferry to the island leaves at ten o'clock. Paul, Sabine and Kumar are among the few passengers on board. The sea is dark and the wind is rising.",
        ),
      },
      {
        kind: 'line',
        speaker: 'sabine',
        text: english('I did not expect the weather to change so quickly. This morning the sky was completely clear.'),
      },
      {
        kind: 'line',
        speaker: 'kumar',
        text: english('The captain has just announced that the crossing will take longer because of the waves.'),
      },
      {
        kind: 'line',
        speaker: 'paul',
        text: english('At least the ferry is strong. We should stay inside and hold the handrails.'),
      },
      {
        kind: 'narration',
        text: english(
          'A wave hits the side of the ferry, and a suitcase slides across the floor. Sabine catches a cup before it falls from the table.',
        ),
      },
      {
        kind: 'line',
        speaker: 'sabine',
        text: english('My neighbour promised to meet me at the harbour, but now she will wait in the rain.'),
      },
      { kind: 'line', speaker: 'paul', text: english('Did you tell her that you are on the night ferry?') },
      {
        kind: 'line',
        speaker: 'sabine',
        text: english('Yes, I sent a message, but the signal disappears outside the bay.'),
      },
      {
        kind: 'line',
        speaker: 'kumar',
        text: english('I have some rice and samosas from my mother. If we share them, the journey will feel shorter.'),
      },
      {
        kind: 'narration',
        text: english(
          'Kumar opens a box wrapped in a checkered cloth. Soon three passengers, then five, are sitting together and telling stories about storms, lost luggage and brave grandmothers.',
        ),
      },
      {
        kind: 'line',
        speaker: 'paul',
        text: english(
          'When I was young, I worked on a fishing boat. One night the engine stopped and we had to row for four hours.',
        ),
      },
      { kind: 'line', speaker: 'sabine', mood: 'surprised', text: english('Four hours! Did you not panic?') },
      {
        kind: 'line',
        speaker: 'paul',
        text: english('We were too tired to panic. And the cook had kept a thermos of hot tea under his coat.'),
      },
      {
        kind: 'narration',
        text: english(
          'By midnight, the storm is still strong. The captain turns the lights down and asks everyone to remain seated. Sabine notices that the rocking has become slower and more regular.',
        ),
      },
      {
        kind: 'line',
        speaker: 'kumar',
        text: english('Listen! The engine has changed its rhythm. We must be entering the shelter of the island.'),
      },
      {
        kind: 'narration',
        text: english(
          'Fifteen minutes later, the ferry reaches the harbour. The lights on the quay shine through the rain, and a woman with an umbrella waves at Sabine.',
        ),
      },
      {
        kind: 'line',
        speaker: 'sabine',
        mood: 'happy',
        text: english('{name}, would you rather trust a fast ferry on a calm sea or a slow ferry in a storm?'),
      },
      {
        kind: 'reply',
        to: 'sabine',
        options: [
          english('I would choose the calm sea, even if the boat were slower.'),
          english('Neither; I only travel by rocket.'),
          english('I would choose the storm because I like wet sandwiches.'),
        ],
      },
      {
        kind: 'question',
        prompt: english('Why will the crossing take longer?'),
        options: [
          english('The waves are high.'),
          english('The captain forgot the route.'),
          english('One engine is out of fuel.'),
        ],
      },
      {
        kind: 'question',
        prompt: english('Why cannot Sabine contact her neighbour?'),
        options: [
          english('There is no signal outside the bay.'),
          english('Her phone fell into the sea.'),
          english('Her neighbour left the island.'),
        ],
      },
      {
        kind: 'question',
        prompt: english('What does Kumar share with the passengers?'),
        options: [english('Rice and samosas'), english('Tea and biscuits'), english('Maps and newspapers')],
      },
      {
        kind: 'question',
        prompt: english('What story does Paul tell?'),
        options: [
          english('He rowed for four hours when an engine stopped.'),
          english('He lost his passport on a ferry.'),
          english('He sailed around the world in a small boat.'),
        ],
      },
      {
        kind: 'question',
        prompt: english('How do they know the ferry is arriving?'),
        options: [
          english('The engine changes rhythm and the harbour lights appear.'),
          english('The captain starts playing music.'),
          english('The rain stops completely.'),
        ],
      },
    ],
  },
  {
    id: 'c1-english-algorithm-editor',
    level: 'c1',
    scene: 'office',
    cast: ['jana', 'simon'],
    languages: ['en'],
    title: english('The Algorithm and the Editor'),
    beats: [
      {
        kind: 'narration',
        text: english(
          'The regional newspaper has introduced an automated system that suggests headlines and identifies the most-read articles of the day. Jana, a young editor, and Simon, the data journalist, are asked to evaluate it.',
        ),
      },
      {
        kind: 'line',
        speaker: 'jana',
        text: english(
          'At first glance the suggestions are impressive. Last week the system predicted the storm story two hours before our reporters called the harbour office.',
        ),
      },
      {
        kind: 'line',
        speaker: 'simon',
        text: english(
          'Predicted is too strong a word. It noticed that a weather alert had been published and that readers were searching for the word storm.',
        ),
      },
      {
        kind: 'line',
        speaker: 'jana',
        text: english('Either way, the clicks doubled. The editor-in-chief is delighted.'),
      },
      {
        kind: 'line',
        speaker: 'simon',
        text: english('Of course she is. But what does the system reward? Not importance, only attention.'),
      },
      {
        kind: 'narration',
        text: english(
          'Simon prints a table. Stories about local council meetings have been placed lower and lower, while a piece about a cat rescued from a tree received six headlines from the software.',
        ),
      },
      {
        kind: 'line',
        speaker: 'jana',
        text: english(
          'The cat story was charming, I admit. Yet the council meeting decided the future of the swimming pool.',
        ),
      },
      {
        kind: 'line',
        speaker: 'simon',
        text: english(
          'And nobody clicked on the pool, so the algorithm concluded that readers do not care. It cannot distinguish between dislike and ignorance.',
        ),
      },
      {
        kind: 'line',
        speaker: 'jana',
        mood: 'curious',
        text: english(
          'Then perhaps we should use it as a tool, not as a judge. It can suggest a headline; the editor decides.',
        ),
      },
      {
        kind: 'line',
        speaker: 'simon',
        text: english(
          'That sounds sensible, but it requires transparency. Readers must know which decisions were made by a person and which by a machine.',
        ),
      },
      {
        kind: 'narration',
        text: english(
          'They design a small note that will appear under every article: "Selected by the editorial team" or "Suggested automatically, checked by an editor". The editor-in-chief is sceptical at first.',
        ),
      },
      {
        kind: 'line',
        speaker: 'jana',
        text: english(
          'If we make mistakes, we should be able to explain them. A newsroom cannot hide behind a black box.',
        ),
      },
      {
        kind: 'line',
        speaker: 'simon',
        text: english(
          'Moreover, the bias will become visible. If the system always favours dramatic words, our readers will notice too.',
        ),
      },
      {
        kind: 'narration',
        text: english(
          'After the trial, the paper keeps the software but changes its rules. Important local stories receive a fixed place on the front page, regardless of their click rate.',
        ),
      },
      {
        kind: 'line',
        speaker: 'jana',
        mood: 'happy',
        text: english('The machine is quick, but it has no sense of responsibility. That part remains ours.'),
      },
      {
        kind: 'line',
        speaker: 'simon',
        text: english('{name}, would you trust a news website that labels its automatic headlines?'),
      },
      {
        kind: 'reply',
        to: 'simon',
        options: [
          english('Yes, I appreciate knowing how the news was chosen.'),
          english('No, I only trust news written by pigeons.'),
          english('I would rather have no labels and more cat videos.'),
        ],
      },
      {
        kind: 'question',
        prompt: english('What did the automated system suggest?'),
        options: [
          english('Headlines and the most-read stories'),
          english('New offices and cheaper printers'),
          english('A new editor-in-chief'),
        ],
      },
      {
        kind: 'question',
        prompt: english('Why did the storm story impress Jana?'),
        options: [
          english('The system suggested it before reporters called the harbour.'),
          english('The system wrote the whole article alone.'),
          english('The storm did not happen at all.'),
        ],
      },
      {
        kind: 'question',
        prompt: english('What does Simon criticise about the system?'),
        options: [
          english('It rewards attention, not importance.'),
          english('It cannot count clicks.'),
          english('It refuses to publish cat stories.'),
        ],
      },
      {
        kind: 'question',
        prompt: english('What do Jana and Simon propose?'),
        options: [
          english('Use the system as a tool and label automatic suggestions.'),
          english('Delete every article published online.'),
          english('Let the algorithm run the newspaper alone.'),
        ],
      },
      {
        kind: 'question',
        prompt: english('What rule is introduced after the trial?'),
        options: [
          english('Important local stories keep a fixed front-page place.'),
          english('Cat stories are banned forever.'),
          english('Only dramatic headlines may be published.'),
        ],
      },
    ],
  },
  {
    id: 'c1-english-empty-plinth',
    level: 'c1',
    scene: 'library',
    cast: ['oma', 'kim'],
    languages: ['en'],
    title: english('The Empty Plinth'),
    beats: [
      {
        kind: 'narration',
        text: english(
          'In the corner of the city museum, a stone plinth stands empty. For a hundred years it carried a bronze figure that had been brought from another continent. Last week, the museum returned the figure after a long dispute.',
        ),
      },
      {
        kind: 'line',
        speaker: 'kim',
        text: english('Oma, why do they leave the plinth empty? Would it not look better with a new statue?'),
      },
      {
        kind: 'line',
        speaker: 'oma',
        text: english(
          'That is exactly what the visitors are arguing about. An empty plinth can tell a story, or it can look like an accident.',
        ),
      },
      {
        kind: 'line',
        speaker: 'kim',
        text: english(
          'I read that the figure was taken during the colonial period. The country that received it back has asked for the space to remain empty for a while.',
        ),
      },
      {
        kind: 'line',
        speaker: 'oma',
        text: english(
          'A pause is not the same as forgetting. It is an invitation to ask whose story was told here and whose was missing.',
        ),
      },
      {
        kind: 'narration',
        text: english(
          'They walk through the exhibition. There are old photographs of the harbour, maps of trade routes and a glass case containing letters written by merchants.',
        ),
      },
      {
        kind: 'line',
        speaker: 'kim',
        text: english(
          'The letters describe the bronze as a gift. But the documents from the other side call it loot. Both versions used the same word: friendship.',
        ),
      },
      {
        kind: 'line',
        speaker: 'oma',
        text: english(
          'Language can build a bridge or hide a wall. That is why the museum now shows both sources side by side.',
        ),
      },
      {
        kind: 'line',
        speaker: 'kim',
        mood: 'curious',
        text: english('Some visitors say that this is too much politics for a museum. They want beauty, not guilt.'),
      },
      {
        kind: 'line',
        speaker: 'oma',
        text: english(
          'Beauty and justice are not enemies. Understanding how an object arrived does not make it less beautiful; it makes our gaze more honest.',
        ),
      },
      {
        kind: 'narration',
        text: english(
          'A school class enters the room. Their teacher asks them to draw a new label for the empty plinth. Within minutes, the children are discussing responsibility, memory and fairness.',
        ),
      },
      {
        kind: 'line',
        speaker: 'kim',
        mood: 'happy',
        text: english('One child wrote: "This space is not empty. It is waiting for a better answer."'),
      },
      {
        kind: 'line',
        speaker: 'oma',
        text: english(
          'I like that. Perhaps that is what the museum should put on the wall, instead of a polished excuse.',
        ),
      },
      {
        kind: 'narration',
        text: english(
          "Before leaving, Oma stands silently in front of the plinth. On the wall behind it, a new panel lists the dates of the object's journey and names the communities that kept asking for its return.",
        ),
      },
      {
        kind: 'line',
        speaker: 'oma',
        text: english('{name}, if you could add one sentence to the panel, what would you write?'),
      },
      {
        kind: 'reply',
        to: 'oma',
        options: [
          english('This object belongs to a history we must tell honestly.'),
          english('Nothing; museums should only show gold.'),
          english('Please return the plinth as well.'),
        ],
      },
      {
        kind: 'question',
        prompt: english('Why is the plinth empty?'),
        options: [
          english('The bronze figure was returned to another country.'),
          english('The figure was stolen by visitors.'),
          english('The museum is being rebuilt.'),
        ],
      },
      {
        kind: 'question',
        prompt: english('What do the two sets of documents say about the bronze?'),
        options: [
          english('One calls it a gift, the other loot.'),
          english('Both call it a kitchen object.'),
          english('Both say it was made of wood.'),
        ],
      },
      {
        kind: 'question',
        prompt: english('How does Oma answer visitors who want beauty without politics?'),
        options: [
          english('Beauty and justice can be understood together.'),
          english('Museums should not show old objects.'),
          english('Politics ruins every statue.'),
        ],
      },
      {
        kind: 'question',
        prompt: english('What does the school class do at the plinth?'),
        options: [
          english('They write new labels for it.'),
          english('They clean the stone with soap.'),
          english('They move it into the café.'),
        ],
      },
      {
        kind: 'question',
        prompt: english('What did one child write?'),
        options: [
          english('The space is waiting for a better answer.'),
          english('The plinth should be sold.'),
          english('Please put a cat statue here.'),
        ],
      },
    ],
  },
  {
    id: 'c1-english-river-commons',
    level: 'c1',
    scene: 'town',
    cast: ['mia', 'leo', 'fritz'],
    languages: ['en'],
    title: english('Who Owns the River?'),
    beats: [
      {
        kind: 'narration',
        text: english(
          'The river runs through three villages and a small town before it reaches the sea. This summer, for the first time in decades, its water level fell below the old bridge.',
        ),
      },
      {
        kind: 'line',
        speaker: 'mia',
        text: english('The farmers upstream have built a new dam. They say they need it to save their fields.'),
      },
      {
        kind: 'line',
        speaker: 'leo',
        text: english(
          'The town needs water for its gardens and for the hospital. And the fish need water too, especially in a dry year.',
        ),
      },
      {
        kind: 'line',
        speaker: 'fritz',
        text: english(
          'I have lived by this river for sixty years. In the past, the village agreed who could take water and when. There was no dam; there was common sense.',
        ),
      },
      {
        kind: 'line',
        speaker: 'mia',
        text: english(
          'But common sense is not the same as law. If one farm uses too much, the others cannot simply ask the river for more.',
        ),
      },
      {
        kind: 'narration',
        text: english(
          'The three communities meet in the town hall. Farmers sit on one side, fishermen on the other, and in the middle are the mayor, a priest and a group of students with notebooks.',
        ),
      },
      {
        kind: 'line',
        speaker: 'fritz',
        text: english(
          'You speak of rights, but the river has no lawyer. Or perhaps it does: the fish, the birds and the children who swim here.',
        ),
      },
      {
        kind: 'line',
        speaker: 'leo',
        text: english(
          'A legal person for the river? Several countries have recognised rivers as entities with rights. That sounds radical, yet it may be practical.',
        ),
      },
      {
        kind: 'line',
        speaker: 'mia',
        text: english(
          'If the river had a legal representative, someone could speak for the fish before the dam is built, not after it has dried out.',
        ),
      },
      {
        kind: 'line',
        speaker: 'fritz',
        text: english(
          'Do not make it too complicated. No commission can replace a farmer who knows how much water the soil needs and how much it loses.',
        ),
      },
      {
        kind: 'line',
        speaker: 'leo',
        text: english(
          'Then we should combine knowledge. A water council with farmers, fishermen, the town and an independent ecologist could set limits every month.',
        ),
      },
      {
        kind: 'narration',
        text: english(
          'The meeting agrees to a one-year trial. A meter will be installed at the dam, and the river will be monitored. If the level drops below an agreed mark, the dam must open for a fixed number of hours.',
        ),
      },
      {
        kind: 'line',
        speaker: 'mia',
        mood: 'happy',
        text: english('It is not a perfect solution, but at least nobody has to bargain alone in a drought.'),
      },
      {
        kind: 'line',
        speaker: 'fritz',
        text: english(
          'And when the young people see the fish return, they will understand why the old rules mattered.',
        ),
      },
      {
        kind: 'line',
        speaker: 'mia',
        text: english('{name}, if a river could speak, what do you think it would demand?'),
      },
      {
        kind: 'reply',
        to: 'mia',
        options: [
          english('Time to recover between dry years.'),
          english('A new concrete bridge and more cars.'),
          english('To be turned into a shopping mall.'),
        ],
      },
      {
        kind: 'question',
        prompt: english("Why did the river's water level fall?"),
        options: [
          english('Farmers built a dam and this summer is dry.'),
          english('The town filled the river with sand.'),
          english('The sea moved closer to the bridge.'),
        ],
      },
      {
        kind: 'question',
        prompt: english('What does Fritz say about the past?'),
        options: [
          english('Villages used to agree on water use without a dam.'),
          english('There was no river before he was born.'),
          english('Farmers were forbidden to grow vegetables.'),
        ],
      },
      {
        kind: 'question',
        prompt: english('What radical idea does Leo mention?'),
        options: [
          english('Giving the river legal rights or a legal representative.'),
          english('Moving the whole town to the coast.'),
          english('Bringing water to the town by train.'),
        ],
      },
      {
        kind: 'question',
        prompt: english('What does the meeting decide?'),
        options: [
          english('A one-year trial with meters and fixed water limits.'),
          english('To close all farms immediately.'),
          english('To build a second dam.'),
        ],
      },
      {
        kind: 'question',
        prompt: english('Why does Fritz trust the old rules?'),
        options: [
          english('Because people learned from living with the river.'),
          english('Because they were written in gold letters.'),
          english('Because they allowed unlimited water for everyone.'),
        ],
      },
    ],
  },
  {
    id: 'c1-english-subtitles',
    level: 'c1',
    scene: 'library',
    cast: ['kumar', 'mia'],
    languages: ['en'],
    title: english('Lost in the Subtitles'),
    beats: [
      {
        kind: 'narration',
        text: english(
          'The film club is preparing a screening of an old comedy from Kolkata. Kumar is translating the English subtitles from Bengali, while Mia checks the jokes with the audience of local students.',
        ),
      },
      {
        kind: 'line',
        speaker: 'kumar',
        text: english(
          'I am stuck on this line. The uncle says: "The rice is playing hide and seek in the pot." The machine translated it as "The rice is missing a person."',
        ),
      },
      {
        kind: 'line',
        speaker: 'mia',
        mood: 'laughing',
        text: english('The machine has no sense of appetite. It probably thinks rice cannot play games.'),
      },
      {
        kind: 'line',
        speaker: 'kumar',
        text: english(
          'Exactly. A literal translation kills the picture. But if I write "There is no food left", the humour disappears completely.',
        ),
      },
      {
        kind: 'line',
        speaker: 'mia',
        text: english(
          'What if you say "The rice is hiding from the guests"? The audience will understand why the pot is empty.',
        ),
      },
      {
        kind: 'line',
        speaker: 'kumar',
        mood: 'happy',
        text: english('That works! The image stays, and the joke survives.'),
      },
      {
        kind: 'narration',
        text: english(
          'They watch the next scene. An old sailor refuses to visit a doctor and insists that the sea is the best medicine. The automatic subtitle suggests: "The ocean is medicine", which makes a young student laugh for the wrong reason.',
        ),
      },
      {
        kind: 'line',
        speaker: 'mia',
        text: english("Now the joke turns into a slogan. We need the sailor's stubbornness, not a medical advert."),
      },
      {
        kind: 'line',
        speaker: 'kumar',
        text: english(
          'In Bengali, the word order puts the verb at the end, so the punchline arrives late. In English, the joke has to land on the last word.',
        ),
      },
      { kind: 'line', speaker: 'mia', text: english('So the subtitles must change the rhythm, not only the words.') },
      {
        kind: 'line',
        speaker: 'kumar',
        text: english(
          'That is what good translators do. We are not machines that carry words in baskets; we rebuild the meaning for a new listener.',
        ),
      },
      {
        kind: 'narration',
        text: english(
          'A student asks whether they should simply abandon automatic translation. Kumar shakes his head. "It is useful for understanding a sign on the road, but not for a joke about rice."',
        ),
      },
      {
        kind: 'line',
        speaker: 'mia',
        text: english(
          'Perhaps the film should show both: the automatic transcription first, then a human version. Then the audience can see what gets lost.',
        ),
      },
      { kind: 'line', speaker: 'kumar', text: english('I like that. It turns the translation itself into a lesson.') },
      {
        kind: 'narration',
        text: english(
          'On the night of the screening, the audience laughs at the right moment. After the film, someone asks Kumar which line was hardest. He repeats the rule about the rice and smiles.',
        ),
      },
      {
        kind: 'line',
        speaker: 'kumar',
        text: english('{name}, what would you do if a joke could not be translated word for word?'),
      },
      {
        kind: 'reply',
        to: 'kumar',
        options: [
          english('I would try to keep the feeling, even if the words change.'),
          english('I would explain it in Morse code.'),
          english('I would delete the joke and all the actors.'),
        ],
      },
      {
        kind: 'question',
        prompt: english('What are Kumar and Mia preparing?'),
        options: [
          english('English subtitles for a Bengali comedy'),
          english('A new film about machines'),
          english('A dinner for the film club'),
        ],
      },
      {
        kind: 'question',
        prompt: english('Why does the machine translation of the rice joke fail?'),
        options: [
          english('It takes the image literally and loses the humour.'),
          english('It translates rice into stones.'),
          english('It refuses to translate food jokes.'),
        ],
      },
      {
        kind: 'question',
        prompt: english("What is Mia's suggestion for the rice line?"),
        options: [
          english('"The rice is hiding from the guests."'),
          english('"The pot is made of gold."'),
          english('"Everyone must eat soup."'),
        ],
      },
      {
        kind: 'question',
        prompt: english('Why must the subtitles change the rhythm?'),
        options: [
          english('The punchline lands differently in English.'),
          english('English viewers read more slowly than Bengali speakers.'),
          english('The actors speak in silence.'),
        ],
      },
      {
        kind: 'question',
        prompt: english('What does Kumar say good translators do?'),
        options: [
          english('Reconstruct meaning for a new listener.'),
          english('Carry words in baskets without changing them.'),
          english('Always trust automatic subtitles.'),
        ],
      },
    ],
  },
  {
    id: 'c1-english-memory-cafe',
    level: 'c1',
    scene: 'cafe',
    cast: ['oma', 'sabine'],
    languages: ['en'],
    title: english('The Memory Café'),
    beats: [
      {
        kind: 'narration',
        text: english(
          'Every second Tuesday, the back room of the corner café becomes a memory café. People with early dementia and their relatives come for coffee, cake and conversations that do not demand perfect recall.',
        ),
      },
      {
        kind: 'line',
        speaker: 'sabine',
        mood: 'happy',
        text: english('Good morning, Oma! You remembered the way again. That is wonderful.'),
      },
      {
        kind: 'line',
        speaker: 'oma',
        text: english(
          'I remembered the corner with the blue door, but not the name of the street. So I followed the smell of coffee.',
        ),
      },
      {
        kind: 'line',
        speaker: 'sabine',
        mood: 'laughing',
        text: english('A reliable guide! The baker uses the same cinnamon as last year.'),
      },
      { kind: 'line', speaker: 'oma', text: english('Last year? Was it last year when the piano player came?') },
      {
        kind: 'line',
        speaker: 'sabine',
        text: english('It was last spring. But if it feels like yesterday, that is fine too.'),
      },
      {
        kind: 'narration',
        text: english(
          'On the wall, a table displays photographs of the town from fifty years ago. There are no questions with right answers; visitors simply talk about what they recognise.',
        ),
      },
      {
        kind: 'line',
        speaker: 'oma',
        text: english('I know that tram. Number eight, yellow inside. I took it to school when I was a girl.'),
      },
      {
        kind: 'line',
        speaker: 'sabine',
        text: english(
          'You see, your memory is not a broken cupboard. It is a house with many drawers, and some open more easily than others.',
        ),
      },
      {
        kind: 'line',
        speaker: 'oma',
        mood: 'curious',
        text: english('Sometimes I cannot find the right drawer. Then I am afraid that I will annoy people.'),
      },
      {
        kind: 'line',
        speaker: 'sabine',
        text: english('Here, nobody is annoyed. We ask differently, and we give each other time.'),
      },
      {
        kind: 'narration',
        text: english(
          'A man and his daughter are looking at the photographs. The daughter is in her forties. Her father points to a picture of a crossroads and says it is the place where he met his wife. The daughter has never heard the story before.',
        ),
      },
      {
        kind: 'line',
        speaker: 'sabine',
        text: english(
          'Stories come back when someone listens without stress. That is the real treatment in this room.',
        ),
      },
      {
        kind: 'narration',
        text: english(
          "Later, the waitress brings a small cake with one candle. It is not Oma's birthday, but the café celebrates the day of the week. Everyone sings a song from the old funfair.",
        ),
      },
      {
        kind: 'line',
        speaker: 'oma',
        mood: 'happy',
        text: english('{name}, if you forget an ordinary word, how do you find your way back?'),
      },
      {
        kind: 'reply',
        to: 'oma',
        options: [
          english('I ask someone or describe the picture in my head.'),
          english('I pretend words do not exist.'),
          english('I shout at the nearest chair.'),
        ],
      },
      {
        kind: 'question',
        prompt: english('What is the memory café?'),
        options: [
          english('A café for people with dementia and their relatives'),
          english('A café that only serves cakes from fifty years ago'),
          english('A school for people who want to score tests'),
        ],
      },
      {
        kind: 'question',
        prompt: english('How did Oma find the café?'),
        options: [
          english('She followed the smell of coffee.'),
          english('She read the street sign correctly.'),
          english('Sabine carried her there.'),
        ],
      },
      {
        kind: 'question',
        prompt: english('What does Sabine compare memory to?'),
        options: [
          english('A house with many drawers, some easier to open.'),
          english('A broken cup that cannot be repaired.'),
          english('A train that never stops at a station.'),
        ],
      },
      {
        kind: 'question',
        prompt: english("What happens when the daughter hears her father's story?"),
        options: [
          english('It is a story she has never heard before.'),
          english('She tells him he is wrong.'),
          english('She leaves the café immediately.'),
        ],
      },
      {
        kind: 'question',
        prompt: english('What does the café celebrate on that day?'),
        options: [english('The day of the week'), english("Oma's real birthday"), english("The waitress's retirement")],
      },
    ],
  },
  {
    id: 'c2-english-last-bookbinder',
    level: 'c2',
    scene: 'workshop',
    cast: ['oma', 'robert'],
    languages: ['en'],
    title: english('The Last Bookbinder'),
    beats: [
      {
        kind: 'narration',
        text: english(
          'Behind the station, where the street narrows and the noise of the traffic fades, Robert keeps a bookbinding workshop. It smells of glue, leather and dust that has settled for centuries.',
        ),
      },
      {
        kind: 'line',
        speaker: 'oma',
        text: english(
          "Robert, this is the book I mentioned. My grandfather's diary. The spine is broken and the pages are loose.",
        ),
      },
      {
        kind: 'line',
        speaker: 'robert',
        text: english('The paper is still strong. Good paper survives neglect better than people do.'),
      },
      { kind: 'line', speaker: 'oma', text: english('Can it be saved?') },
      {
        kind: 'line',
        speaker: 'robert',
        text: english('It can be rebound, but I will not make it look new. The tears are part of its history.'),
      },
      {
        kind: 'line',
        speaker: 'oma',
        text: english('I do not want a new book. I want to open a page without it falling apart.'),
      },
      {
        kind: 'narration',
        text: english(
          'Robert works slowly. He separates the old glue with a thin knife, gathers the loose sections and sews them again with linen thread. Oma watches from a wooden stool.',
        ),
      },
      {
        kind: 'line',
        speaker: 'robert',
        text: english(
          'Most of my customers bring me family papers now. Nobody needs a binder for a novel that can be bought for eight euros.',
        ),
      },
      { kind: 'line', speaker: 'oma', text: english('And yet you continue.') },
      {
        kind: 'line',
        speaker: 'robert',
        text: english(
          'What else would I do? A machine can cut covers faster, but it cannot decide which crack to leave and which to repair.',
        ),
      },
      { kind: 'line', speaker: 'oma', text: english('So this is not about efficiency.') },
      {
        kind: 'line',
        speaker: 'robert',
        text: english(
          'It is about consent. The book tells me how it wants to be treated. If I ignore its age, I destroy what I was hired to preserve.',
        ),
      },
      {
        kind: 'narration',
        text: english(
          'He covers a small tear with thin Japanese paper. The mark remains visible, like a scar that no longer hurts. Then he presses the book under a pile of old encyclopaedias.',
        ),
      },
      { kind: 'line', speaker: 'oma', text: english('You sound like a doctor.') },
      {
        kind: 'line',
        speaker: 'robert',
        mood: 'happy',
        text: english('A doctor of paper, perhaps. And my patients rarely complain.'),
      },
      {
        kind: 'narration',
        text: english(
          "When the diary is ready, Oma opens it carefully. A list of names, a pressed ticket and a recipe in her grandfather's hand are still there. She reads one line aloud and has to pause.",
        ),
      },
      { kind: 'line', speaker: 'robert', text: english('Take your time. Books are patient too.') },
      {
        kind: 'line',
        speaker: 'oma',
        mood: 'happy',
        text: english('{name}, what object would you ask someone to repair instead of replacing?'),
      },
      {
        kind: 'reply',
        to: 'oma',
        options: [
          english('An old watch from my family, even if it is not valuable.'),
          english('A plastic bag from the supermarket.'),
          english('Nothing; throwing things away is always better.'),
        ],
      },
      {
        kind: 'question',
        prompt: english('What does Oma bring to Robert?'),
        options: [
          english("Her grandfather's damaged diary"),
          english('A new novel with a blue cover'),
          english('A box of old newspapers'),
        ],
      },
      {
        kind: 'question',
        prompt: english('Why does Robert refuse to make the book look new?'),
        options: [
          english('The tears are part of its history.'),
          english('He does not know how to cut new covers.'),
          english('The paper is completely rotten.'),
        ],
      },
      {
        kind: 'question',
        prompt: english('What does Robert say about machines?'),
        options: [
          english('They cut fast but cannot decide what to preserve.'),
          english('They make better family diaries.'),
          english('They always ruin old paper.'),
        ],
      },
      {
        kind: 'question',
        prompt: english('What does Robert mean by consent?'),
        options: [
          english("The book's age should guide how it is treated."),
          english('The customer must sign a contract in gold.'),
          english('The book must agree to be sold.'),
        ],
      },
      {
        kind: 'question',
        prompt: english('What does Oma find still inside the diary?'),
        options: [
          english('A list of names, a pressed ticket and a recipe'),
          english('A modern credit card and a map'),
          english('Only empty pages'),
        ],
      },
    ],
  },
  {
    id: 'c2-english-silent-minute',
    level: 'c2',
    scene: 'square',
    cast: ['becker', 'sabine'],
    languages: ['en'],
    title: english('The Silent Minute'),
    beats: [
      {
        kind: 'narration',
        text: english(
          'The town assembly has gathered in the square to debate the future of the old cinema. What began as a practical question about repairs has turned into an argument about identity.',
        ),
      },
      {
        kind: 'line',
        speaker: 'becker',
        text: english(
          'Before we vote, I propose a minute of silence. Not for the cinema, but for the way we have been speaking to one another.',
        ),
      },
      {
        kind: 'line',
        speaker: 'sabine',
        mood: 'curious',
        text: english('A minute of silence? Will it change any minds?'),
      },
      {
        kind: 'line',
        speaker: 'becker',
        text: english(
          'Perhaps not. But it may remind us that a decision made in anger is usually a decision we regret.',
        ),
      },
      {
        kind: 'narration',
        text: english(
          'The square becomes quiet. Some people look at their shoes; others look at the faded letters of the cinema sign. A pigeon lands on a lamp post.',
        ),
      },
      {
        kind: 'line',
        speaker: 'becker',
        text: english('Thank you. Now let me state the two positions as fairly as I can.'),
      },
      {
        kind: 'line',
        speaker: 'becker',
        text: english(
          'Some want to sell the building to a developer who promises shops and apartments. Others want to restore it as a community cinema and theatre.',
        ),
      },
      {
        kind: 'line',
        speaker: 'sabine',
        text: english(
          "The developer's offer is higher than our savings. We cannot pretend that money does not matter.",
        ),
      },
      {
        kind: 'line',
        speaker: 'becker',
        text: english('No, it matters. But the value of a place cannot be reduced to the price on a contract.'),
      },
      {
        kind: 'line',
        speaker: 'sabine',
        text: english(
          'Careful, Becker. That sentence sounds noble, but noble sentences can also hide a lack of responsibility.',
        ),
      },
      {
        kind: 'line',
        speaker: 'becker',
        mood: 'laughing',
        text: english(
          'You are right. Let us make the question concrete: who will pay for the roof, and who will use the rooms on a Tuesday morning?',
        ),
      },
      {
        kind: 'line',
        speaker: 'sabine',
        text: english(
          'The library could move its reading club here, and the school needs a stage for its concerts. That is a real use, not a dream.',
        ),
      },
      {
        kind: 'narration',
        text: english(
          'For an hour, the debate moves between numbers and memories. Then an old woman rises and says that she had her first dance in the cinema in 1958. The square falls silent again, but differently.',
        ),
      },
      {
        kind: 'line',
        speaker: 'becker',
        text: english(
          'I do not believe we can save every old building. Yet we should not destroy one merely because we cannot imagine a use for it.',
        ),
      },
      {
        kind: 'line',
        speaker: 'sabine',
        text: english(
          'Then let us vote on a pilot: the town lends the cinema to the association for one year. If the roof fails, we will have lost time, not the whole argument.',
        ),
      },
      {
        kind: 'narration',
        text: english(
          'The vote is close, but the pilot passes. People leave slowly, talking in small groups. The cinema sign will be lit again on Friday for the first time in years.',
        ),
      },
      {
        kind: 'line',
        speaker: 'becker',
        text: english('{name}, do you think a minute of silence can help a difficult debate?'),
      },
      {
        kind: 'reply',
        to: 'becker',
        options: [
          english('Yes, if it creates room to listen rather than to win.'),
          english('No, silence is always a waste of time.'),
          english('Only if everyone speaks at the same time afterwards.'),
        ],
      },
      {
        kind: 'question',
        prompt: english('Why does Becker propose a minute of silence?'),
        options: [
          english('To calm the tone of the debate.'),
          english("To remember the cinema's first owner."),
          english('To wait for the mayor to arrive.'),
        ],
      },
      {
        kind: 'question',
        prompt: english('What are the two positions on the cinema?'),
        options: [
          english('Sell to a developer or restore it as a community venue.'),
          english('Close it permanently or turn it into a car park.'),
          english('Build a new cinema outside the town or keep the old sign.'),
        ],
      },
      {
        kind: 'question',
        prompt: english('What concrete use does Sabine suggest?'),
        options: [
          english('The library reading club and school concerts.'),
          english('A supermarket and a hotel.'),
          english('A private club for the town council.'),
        ],
      },
      {
        kind: 'question',
        prompt: english('What does Becker admit?'),
        options: [
          english('Not every old building can be saved.'),
          english('The cinema belongs to him personally.'),
          english('He had never heard of the cinema before.'),
        ],
      },
      {
        kind: 'question',
        prompt: english('What does the assembly decide?'),
        options: [
          english('A one-year pilot for the community association.'),
          english('To sell the cinema immediately.'),
          english('To demolish the building before winter.'),
        ],
      },
    ],
  },
  {
    id: 'c2-english-data-graveyard',
    level: 'c2',
    scene: 'office',
    cast: ['simon', 'jana'],
    languages: ['en'],
    title: english('The Data Graveyard'),
    beats: [
      {
        kind: 'narration',
        text: english(
          'The company has asked Simon and Jana to prepare a five-year audit of its digital records. Somewhere in the archive lies a legacy system nobody has opened since 2019.',
        ),
      },
      {
        kind: 'line',
        speaker: 'simon',
        text: english(
          'The files are technically alive, but no current software can read them. A server is still running in a cool room because nobody dared switch it off.',
        ),
      },
      {
        kind: 'line',
        speaker: 'jana',
        text: english('A digital graveyard with its own air conditioning. How poetic.'),
      },
      {
        kind: 'line',
        speaker: 'simon',
        text: english(
          'Poetic, yes, but expensive. And it contains personal data from thousands of customers who once agreed to something they have long forgotten.',
        ),
      },
      { kind: 'line', speaker: 'jana', text: english('Do we still have the legal right to keep all of it?') },
      {
        kind: 'line',
        speaker: 'simon',
        text: english(
          'Only if it remains necessary for its original purpose. The trouble is that nobody can determine the purpose without opening the archive, and opening it may itself be a privacy risk.',
        ),
      },
      {
        kind: 'narration',
        text: english(
          'They open a test copy on an isolated machine. There are scanned contracts, forgotten support tickets, photographs taken at a summer party, and a folder simply named "later".',
        ),
      },
      {
        kind: 'line',
        speaker: 'jana',
        mood: 'surprised',
        text: english(
          'Look at this. A customer asked six times to have her account deleted. Nobody answered, but the request was marked "resolved".',
        ),
      },
      {
        kind: 'line',
        speaker: 'simon',
        text: english('That is not an archive problem. That is a failure of responsibility disguised as storage.'),
      },
      {
        kind: 'line',
        speaker: 'jana',
        text: english(
          'If we delete everything, we also destroy evidence of what the company did. If we keep everything, we preserve the harm and the risk.',
        ),
      },
      {
        kind: 'line',
        speaker: 'simon',
        text: english(
          'Perhaps the answer is not all or nothing. We can separate records we must keep for law or history from data whose purpose has expired, and document every deletion.',
        ),
      },
      {
        kind: 'line',
        speaker: 'jana',
        text: english('And we should publish a clear policy. Silence is what turned a backup into a graveyard.'),
      },
      {
        kind: 'narration',
        text: english(
          'The audit takes months. Some files are migrated, others are destroyed with certificates. The old server is switched off on a Friday afternoon, and the cool room finally becomes a meeting space.',
        ),
      },
      {
        kind: 'line',
        speaker: 'simon',
        text: english('It feels strange to celebrate a shutdown. Yet forgetting can also be an ethical act.'),
      },
      {
        kind: 'line',
        speaker: 'jana',
        text: english('A responsible memory decides not only what to preserve, but also what it has no right to keep.'),
      },
      {
        kind: 'line',
        speaker: 'simon',
        text: english('{name}, if you could delete one kind of old data forever, what would it be?'),
      },
      {
        kind: 'reply',
        to: 'simon',
        options: [
          english('Records that were collected without a clear purpose.'),
          english('Every email that contains the word meeting.'),
          english('Only my old school report cards.'),
        ],
      },
      {
        kind: 'question',
        prompt: english('Why does the old server remain switched on?'),
        options: [
          english('Nobody has dared to deal with its unreadable files.'),
          english("It holds the only copy of the company's website."),
          english('The building has no electricity switch.'),
        ],
      },
      {
        kind: 'question',
        prompt: english('What does Simon say about the personal data?'),
        options: [
          english('It belongs to customers who have forgotten agreeing to it.'),
          english('It is no longer personal data.'),
          english('It can be sold to any interested company.'),
        ],
      },
      {
        kind: 'question',
        prompt: english('What troubling item do they find in the test copy?'),
        options: [
          english('A customer\'s repeated deletion request marked "resolved".'),
          english('A photograph of a famous actor.'),
          english('A folder containing only blank pages.'),
        ],
      },
      {
        kind: 'question',
        prompt: english('What approach does Simon propose?'),
        options: [
          english('Separate records that must be kept from expired data, with documented deletions.'),
          english('Delete the whole archive without recording anything.'),
          english('Keep everything and never open it again.'),
        ],
      },
      {
        kind: 'question',
        prompt: english('What does Jana say about responsible memory?'),
        options: [
          english('It also decides what it has no right to keep.'),
          english('It means storing every file forever.'),
          english('It only concerns old photographs.'),
        ],
      },
    ],
  },
  {
    id: 'c2-english-lighthouse-ledger',
    level: 'c2',
    scene: 'cliffs',
    cast: ['oma', 'hans'],
    languages: ['en'],
    title: english('The Lighthouse Ledger'),
    beats: [
      {
        kind: 'narration',
        text: english(
          "The lighthouse on the northern cliff has been automated for years, but its keeper's cottage still holds a heavy ledger on the kitchen table. Oma and Hans, who grew up on the island, open it on a wet October afternoon.",
        ),
      },
      {
        kind: 'line',
        speaker: 'hans',
        text: english(
          'Every night the keeper wrote the weather, the ships, and anything unusual. Look at this entry from 1911: "Two boats missed the channel. Fog. We rang the bell until dawn."',
        ),
      },
      {
        kind: 'line',
        speaker: 'oma',
        text: english(
          'Extraordinary. Today a satellite would warn both boats, and a machine would log the fog as a number.',
        ),
      },
      {
        kind: 'line',
        speaker: 'hans',
        text: english(
          "Yes, but a machine would not write down that the keeper's daughter carried hot soup to the men in the bell tower.",
        ),
      },
      {
        kind: 'line',
        speaker: 'oma',
        text: english('The ledger is not merely a record of weather. It is a chronicle of care.'),
      },
      {
        kind: 'line',
        speaker: 'hans',
        text: english(
          'My grandfather was a keeper here. He never spoke much about it. When I read these pages, I hear his voice.',
        ),
      },
      {
        kind: 'narration',
        text: english(
          'Oma turns carefully to a page with a pressed feather. Beside it the keeper noted a ship that had lost its mast but reached the harbour at dawn. The ink is faded, yet the relief in his words remains.',
        ),
      },
      {
        kind: 'line',
        speaker: 'oma',
        text: english(
          'Some pages are almost blank because nothing happened. And still he wrote: "Quiet night. Wind from the west."',
        ),
      },
      {
        kind: 'line',
        speaker: 'hans',
        text: english('Silence in the ledger is not emptiness. It means that everyone survived another night.'),
      },
      {
        kind: 'line',
        speaker: 'oma',
        text: english('The island council wants to digitise the ledger. Should they scan every page?'),
      },
      {
        kind: 'line',
        speaker: 'hans',
        text: english(
          'Scan it, certainly. But the paper must stay here. A screen can show the words; it cannot show how the damp curled the corners.',
        ),
      },
      {
        kind: 'line',
        speaker: 'oma',
        text: english(
          'And the young people who visit should be allowed to turn the pages, with clean hands and patience.',
        ),
      },
      {
        kind: 'narration',
        text: english(
          "Outside, the rain grows heavier. A modern lamp on the tower switches itself on, a steady white beam turning across the water without a keeper's hand. Hans watches it and sighs.",
        ),
      },
      {
        kind: 'line',
        speaker: 'hans',
        text: english(
          'The light is brighter now, and safer. Yet I wonder whether the ships know anyone is still watching.',
        ),
      },
      {
        kind: 'line',
        speaker: 'oma',
        text: english('Perhaps that is what the ledger is for: to prove that somebody was.)'),
      },
      { kind: 'line', speaker: 'hans', text: english('{name}, what would you write in a lighthouse ledger tonight?') },
      {
        kind: 'reply',
        to: 'hans',
        options: [
          english('Rain from the west, and everyone safely home.'),
          english('Nothing; paper is not useful.'),
          english('The lighthouse is a spaceship.'),
        ],
      },
      {
        kind: 'question',
        prompt: english("What does the keeper's ledger record?"),
        options: [
          english('Weather, ships and unusual events'),
          english('Only the names of visitors'),
          english('The price of fish each morning'),
        ],
      },
      {
        kind: 'question',
        prompt: english('What does Oma call the ledger?'),
        options: [
          english('A chronicle of care.'),
          english('A useless old notebook.'),
          english('A secret book of poetry.'),
        ],
      },
      {
        kind: 'question',
        prompt: english('What does Hans say about a quiet night?'),
        options: [
          english('It means everyone survived another night.'),
          english('It means the keeper forgot his work.'),
          english('It means the ships stayed in port forever.'),
        ],
      },
      {
        kind: 'question',
        prompt: english("What is the council's plan for the ledger?"),
        options: [
          english('To digitise it while keeping the paper on the island.'),
          english('To send the original ledger to a museum abroad.'),
          english('To burn it because it is too old.'),
        ],
      },
      {
        kind: 'question',
        prompt: english('Why does Hans hesitate near the new lamp?'),
        options: [
          english('It is safer, but it feels as if nobody is watching.'),
          english('The lamp is too dim for ships to see.'),
          english('He does not know how to switch it on.'),
        ],
      },
    ],
  },
  {
    id: 'c2-english-untranslatable',
    level: 'c2',
    scene: 'library',
    cast: ['kumar', 'mia'],
    languages: ['en'],
    title: english('A Word Without a Dictionary'),
    beats: [
      {
        kind: 'narration',
        text: english(
          'The language evening in the library has reached its final question: is there a word in your mother tongue that no single English word can replace?',
        ),
      },
      {
        kind: 'line',
        speaker: 'kumar',
        text: english(
          'In Bengali, we have a word for the sadness you feel when a guest leaves, but only after you have enjoyed their company. It is not quite grief, and not quite peace.',
        ),
      },
      {
        kind: 'line',
        speaker: 'mia',
        text: english(
          'We call that a feeling made of too many rooms. Perhaps English would build it from three or four words.',
        ),
      },
      {
        kind: 'line',
        speaker: 'kumar',
        text: english(
          'Maybe. But a phrase explains; a word recognises. When you hear the single word, you know immediately that someone else has felt the same.',
        ),
      },
      {
        kind: 'line',
        speaker: 'mia',
        text: english(
          'Then the dictionary is not only a list of equivalents. It is a map of what a community has decided to notice.',
        ),
      },
      {
        kind: 'line',
        speaker: 'kumar',
        text: english('And what it has chosen to ignore. Some things have many names, others none at all.'),
      },
      {
        kind: 'narration',
        text: english(
          'A woman in the audience mentions a Finnish word for the space around a person that must not be entered without permission. A student laughs and says that in his family, that space is called the kitchen.',
        ),
      },
      {
        kind: 'line',
        speaker: 'mia',
        text: english(
          'Humour travels differently too. An irony that feels gentle in one language can sound like an insult in another.',
        ),
      },
      {
        kind: 'line',
        speaker: 'kumar',
        text: english(
          'Which is why translation is not a machine replacing one label with another. It is a negotiation between two ways of living.',
        ),
      },
      {
        kind: 'line',
        speaker: 'mia',
        text: english(
          'But if every translator negotiates differently, can a translated poem still belong to its author?',
        ),
      },
      {
        kind: 'line',
        speaker: 'kumar',
        text: english(
          'It belongs to its author and to its new readers. The poem changes a little, as a house changes when new people live in it.',
        ),
      },
      {
        kind: 'line',
        speaker: 'mia',
        text: english('Yet something must survive. If everything changes, we are only reading ourselves.'),
      },
      {
        kind: 'line',
        speaker: 'kumar',
        text: english(
          'The trace survives. A rhythm, an image, a pause. You cannot prove it with a dictionary, but you know when it is gone.',
        ),
      },
      {
        kind: 'narration',
        text: english(
          'The librarian writes the Bengali word on a card and pins it to a board. Around it, visitors add their own words: for the smell before rain, for the phone call from an old friend, for the silence after a wrong question.',
        ),
      },
      {
        kind: 'line',
        speaker: 'mia',
        mood: 'happy',
        text: english('Look at the board. It is not a dictionary of answers. It is a dictionary of attempts.'),
      },
      {
        kind: 'line',
        speaker: 'kumar',
        text: english('{name}, what is a word in a language you know that English cannot hold in one piece?'),
      },
      {
        kind: 'reply',
        to: 'kumar',
        options: [
          english('There is a word for the comfort of a familiar meal after a long journey.'),
          english('No word; all languages are identical.'),
          english('The word for the sound of a triangle.'),
        ],
      },
      {
        kind: 'question',
        prompt: english('What is the question of the language evening?'),
        options: [
          english('Is there a word that has no single English equivalent?'),
          english('How many words does English have?'),
          english('Which language is the easiest to learn?'),
        ],
      },
      {
        kind: 'question',
        prompt: english('Why does Kumar prefer a single word to a long explanation?'),
        options: [
          english('A word makes you feel that someone else has felt the same.'),
          english('Words are shorter in dictionaries.'),
          english('Explanations are always false.'),
        ],
      },
      {
        kind: 'question',
        prompt: english('What does Mia compare a dictionary to?'),
        options: [
          english('A map of what a community notices.'),
          english('A legal contract between countries.'),
          english('A wall that stops languages from meeting.'),
        ],
      },
      {
        kind: 'question',
        prompt: english('What does Kumar say translation is?'),
        options: [
          english('A negotiation between two ways of living.'),
          english('A machine replacing one label with another.'),
          english('A search for a single exact word.'),
        ],
      },
      {
        kind: 'question',
        prompt: english('What do visitors add to the board?'),
        options: [
          english('Words for feelings and moments they know.'),
          english('Only the names of the librarians.'),
          english('Their shopping lists.'),
        ],
      },
    ],
  },
];
