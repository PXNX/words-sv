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
      { kind: 'line', speaker: 'mia', text: english('Oh no. I can borrow some eggs from Grandma next door.') },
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
      { kind: 'line', speaker: 'lilith', mood: 'curious', sfx: 'meow', text: english('Meow?') },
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
          english('No, thank you. I had a big breakfast.'),
          english('I don’t like sweet food in the morning.'),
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
        options: [english('From Grandma next door'), english('From the supermarket'), english('From Lilith')],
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
          'Kim and Grandma walk into the city library. It is quiet and smells of paper and old wood. Grandma wants a big book for the weekend.',
        ),
      },
      { kind: 'line', speaker: 'kim', text: english('Grandma, do you have a library card?') },
      { kind: 'line', speaker: 'oma', text: english('No, I do not. I had one many years ago.') },
      {
        kind: 'narration',
        text: english(
          'Kim shows Grandma the small desk near the door. A friendly woman gives Grandma a white card and a welcome list.',
        ),
      },
      { kind: 'line', speaker: 'oma', mood: 'happy', text: english('Thank you! Can I take three books at a time?') },
      { kind: 'narration', text: english('The woman smiles and says: "Yes, and you can keep them for three weeks."') },
      {
        kind: 'line',
        speaker: 'kim',
        text: english('Look, Grandma! Here are the large-print books. The letters are nice and big.'),
      },
      { kind: 'line', speaker: 'oma', text: english('Wonderful. I would like a mystery story from Scotland.') },
      {
        kind: 'narration',
        text: english(
          'Grandma finds a red book about a lost train. Kim finds a comic about a brave mouse. Then Kim sees a small sign.',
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
          'They sit by the window for a while. Grandma reads the first page, and Kim draws the mouse. Then Grandma looks up from her book and asks a question.',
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
      { kind: 'narration', text: english('Before they leave, Grandma puts her new white card in her coat pocket.') },
      {
        kind: 'question',
        prompt: english('Where are Kim and Grandma?'),
        options: [english('In the library'), english('In a bakery'), english('At the airport')],
      },
      {
        kind: 'question',
        prompt: english('Why does Grandma need a card?'),
        options: [english('To take books home'), english('To buy coffee'), english('To open the door')],
      },
      {
        kind: 'question',
        prompt: english('How long can Grandma keep the books?'),
        options: [english('For three weeks'), english('For one hour'), english('For one year')],
      },
      {
        kind: 'question',
        prompt: english('What kind of book does Grandma want?'),
        options: [english('A mystery story'), english('A cookbook about soup'), english('A book about cars')],
      },
      {
        kind: 'question',
        prompt: english('Where does Grandma put her card at the end?'),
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
        text: english('Grandma and Mia go to the market on Saturday morning. They want to buy food for a picnic.'),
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
      { kind: 'line', speaker: 'mia', text: english('Look, Grandma! The apples are on sale today.') },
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
        prompt: english('Where do Grandma and Mia go?'),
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
        options: [
          english('She cannot find the basket.'),
          english('She lost her shoes.'),
          english('Grandma is sleeping.'),
        ],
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
      { kind: 'line', speaker: 'lilith', mood: 'sleepy', sfx: 'purr', text: english('Meow...') },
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
      { kind: 'line', speaker: 'fritz', text: english('Moo! Sorry, that was Berta. She wants to say hello.') },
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
          english('No, I usually take the bus to work.'),
          english('I walk to work because it is close.'),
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
          'Grandma and Leo are going to the north of Scotland on the night train. They have a small compartment with two beds, a window and a little table.',
        ),
      },
      { kind: 'line', speaker: 'leo', text: english('Grandma, have you ever slept on a train before?') },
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
          'Grandma pours the tea. It is hot and sweet. Leo listens while the station clock ticks slowly and other passengers walk past with suitcases.',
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
          'Finally the train starts to move. The lights of the station slide away. Grandma opens the window a little and the night air smells of rain and fresh fields.',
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
        prompt: english('Where are Grandma and Leo travelling?'),
        options: [
          english('To the north of Scotland'),
          english('To the south of Spain'),
          english('To the centre of London'),
        ],
      },
      {
        kind: 'question',
        prompt: english('Why is the night train delayed?'),
        options: [
          english('There is an obstacle on the track.'),
          english('The driver is sleeping.'),
          english('Grandma lost the tickets.'),
        ],
      },
      {
        kind: 'question',
        prompt: english('What do they drink while they wait?'),
        options: [english("Tea from Grandma's flask"), english('Cold lemonade'), english('Coffee from the driver')],
      },
      {
        kind: 'question',
        prompt: english('What story does Grandma tell?'),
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
          'Grandma and Leo call a meeting in the back room. They invite customers, teachers and local writers. Twenty people sit on small chairs between shelves of poetry and travel guides.',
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
        prompt: english('What solution do Grandma and Leo propose?'),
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
          english('Grandma is the bank director.'),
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
        text: english('Would you rather trust a fast ferry on a calm sea or a slow ferry in a storm?'),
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
        text: english('Grandma, why do they leave the plinth empty? Would it not look better with a new statue?'),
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
          "Before leaving, Grandma stands silently in front of the plinth. On the wall behind it, a new panel lists the dates of the object's journey and names the communities that kept asking for its return.",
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
        prompt: english('How does Grandma answer visitors who want beauty without politics?'),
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
        speaker: 'mia',
        text: english('What would you do if a joke could not be translated word for word?'),
      },
      {
        kind: 'reply',
        to: 'mia',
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
        text: english('Good morning, Grandma! You remembered the way again. That is wonderful.'),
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
          "Later, the waitress brings a small cake with one candle. It is not Grandma's birthday, but the café celebrates the day of the week. Everyone sings a song from the old funfair.",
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
        prompt: english('How did Grandma find the café?'),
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
        options: [
          english('The day of the week'),
          english("Grandma's real birthday"),
          english("The waitress's retirement"),
        ],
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
          'Robert works slowly. He separates the old glue with a thin knife, gathers the loose sections and sews them again with linen thread. Grandma watches from a wooden stool.',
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
          "When the diary is ready, Grandma opens it carefully. A list of names, a pressed ticket and a recipe in her grandfather's hand are still there. She reads one line aloud and has to pause.",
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
        prompt: english('What does Grandma bring to Robert?'),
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
        prompt: english('What does Grandma find still inside the diary?'),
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
          "The lighthouse on the northern cliff has been automated for years, but its keeper's cottage still holds a heavy ledger on the kitchen table. Grandma and Hans, who grew up on the island, open it on a wet October afternoon.",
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
          'Grandma turns carefully to a page with a pressed feather. Beside it the keeper noted a ship that had lost its mast but reached the harbour at dawn. The ink is faded, yet the relief in his words remains.',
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
        prompt: english('What does Grandma call the ledger?'),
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
        speaker: 'mia',
        text: english('What is a word in a language you know that English cannot hold in one piece?'),
      },
      {
        kind: 'reply',
        to: 'mia',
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
  {
    id: 'a1-english-rain-boots',
    level: 'a1',
    scene: 'home',
    cast: ['mia', 'oma'],
    languages: ['en'],
    title: english('The Red Rain Boots'),
    beats: [
      {
        kind: 'narration',
        text: english(
          'It is Saturday morning and Mia visits Grandma. The sun is shining, and the garden is still wet from the night.',
        ),
      },
      { kind: 'line', speaker: 'oma', text: english('Good morning, Mia! Are you ready for our walk?') },
      { kind: 'line', speaker: 'mia', text: english('Yes! But I have only one red boot. Where is the other boot?') },
      {
        kind: 'narration',
        text: english(
          'Grandma looks under the table and behind the door. Mia looks in the hall and under the coat. No second boot.',
        ),
      },
      {
        kind: 'line',
        speaker: 'oma',
        mood: 'curious',
        text: english('Wait. Yesterday you played in the garden with the watering can.'),
      },
      { kind: 'line', speaker: 'mia', mood: 'happy', text: english('Oh! I made a river for my paper boat!') },
      {
        kind: 'narration',
        text: english(
          'They go outside. Near the tomato plants, a red boot stands in the mud. A small paper boat is inside it.',
        ),
      },
      { kind: 'line', speaker: 'mia', mood: 'laughing', text: english('My boat is in my boot! What a funny harbour!') },
      {
        kind: 'line',
        speaker: 'oma',
        text: english('Now we need water to clean it. Then both boots can go for a walk.'),
      },
      {
        kind: 'narration',
        text: english(
          'Mia washes the boot with the hose. Grandma finds a dry pair of socks. Soon the two red boots shine in the sun.',
        ),
      },
      { kind: 'line', speaker: 'oma', text: english('{name}, what do you wear when it rains?') },
      {
        kind: 'reply',
        to: 'oma',
        options: [
          english('I wear a raincoat and boots.'),
          english('I wear a paper hat and gloves.'),
          english('I wear nothing and hope for snow.'),
        ],
      },
      {
        kind: 'question',
        prompt: english('Who visits Grandma?'),
        options: [english('Mia'), english('Tom'), english('Paul')],
      },
      {
        kind: 'question',
        prompt: english('What is missing?'),
        options: [english('One red boot'), english('The garden watering can'), english('A blue coat')],
      },
      {
        kind: 'question',
        prompt: english('Where is the boot?'),
        options: [
          english('In the garden near the tomato plants'),
          english('Under the kitchen table'),
          english('At the bus stop'),
        ],
      },
      {
        kind: 'question',
        prompt: english('What is inside the boot?'),
        options: [english('A small paper boat'), english('A baby bird'), english('A pair of socks')],
      },
      {
        kind: 'question',
        prompt: english('What do they do before the walk?'),
        options: [
          english('They clean the boot and find dry socks.'),
          english('They buy new boots.'),
          english('They stay at home all day.'),
        ],
      },
    ],
  },
  {
    id: 'a1-english-birthday-cake',
    level: 'a1',
    scene: 'home',
    cast: ['leo', 'mia'],
    languages: ['en'],
    title: english('Baking for Grandpa'),
    beats: [
      {
        kind: 'narration',
        text: english(
          'Leo and Mia want to bake a cake for Grandpa. His birthday is today. They have flour, butter, eggs and apples.',
        ),
      },
      {
        kind: 'line',
        speaker: 'leo',
        mood: 'happy',
        text: english('Let us make an apple cake. Grandpa loves apples.'),
      },
      { kind: 'line', speaker: 'mia', text: english('Good idea. I can cut the apples and you can mix the eggs.') },
      {
        kind: 'narration',
        text: english(
          'Leo mixes the eggs and butter. Mia puts the apples on the cake. Then Leo looks at the bag of sugar.',
        ),
      },
      { kind: 'line', speaker: 'leo', text: english('Oh no. The sugar bag is empty!') },
      { kind: 'line', speaker: 'mia', text: english('Do we have honey? Honey is sweet too.') },
      {
        kind: 'narration',
        text: english(
          'Mia finds a jar of honey in the cupboard. Leo puts two spoons of honey into the bowl and mixes again.',
        ),
      },
      {
        kind: 'line',
        speaker: 'leo',
        text: english('The cake is ready. Now it must go into the oven for forty minutes.'),
      },
      {
        kind: 'narration',
        text: english(
          'While the cake bakes, Mia draws a card. Leo writes a poem about apples and honey. The kitchen smells wonderful.',
        ),
      },
      {
        kind: 'line',
        speaker: 'mia',
        mood: 'happy',
        text: english('The cake is golden and warm. Grandpa will be here in ten minutes.'),
      },
      { kind: 'line', speaker: 'leo', text: english('{name}, what do you like to bake?') },
      {
        kind: 'reply',
        to: 'leo',
        options: [
          english('I like to bake bread and cookies.'),
          english('I like to bake old shoes.'),
          english('I never use an oven, only a fridge.'),
        ],
      },
      {
        kind: 'question',
        prompt: english('Whose birthday is it?'),
        options: [english("Grandpa's"), english("Grandma's"), english("Tom's")],
      },
      {
        kind: 'question',
        prompt: english('What do Leo and Mia bake?'),
        options: [english('An apple cake'), english('A fish soup'), english('A chocolate hat')],
      },
      {
        kind: 'question',
        prompt: english('Why do they use honey?'),
        options: [
          english('There is no sugar left.'),
          english('Grandpa is allergic to honey.'),
          english('The sugar is too heavy.'),
        ],
      },
      {
        kind: 'question',
        prompt: english('How long does the cake stay in the oven?'),
        options: [english('Forty minutes'), english('Ten seconds'), english('Two days')],
      },
      {
        kind: 'question',
        prompt: english('What do they make while the cake bakes?'),
        options: [english('A card and a poem'), english('A new oven'), english('A list of vegetables')],
      },
    ],
  },
  {
    id: 'a1-english-bus-stop',
    level: 'a1',
    scene: 'station',
    cast: ['jana', 'paul'],
    languages: ['en'],
    title: english('The Bus Stop in the Sun'),
    beats: [
      {
        kind: 'narration',
        text: english('Jana and Paul wait for the bus in the morning. The sun is warm, and the red bus is late.'),
      },
      { kind: 'line', speaker: 'jana', text: english("The timetable says eight o'clock. It is eight fifteen now.") },
      {
        kind: 'line',
        speaker: 'paul',
        text: english('Maybe the driver is drinking coffee. Or maybe the bus is sleeping.'),
      },
      {
        kind: 'narration',
        text: english('A woman with a big bag comes to the stop. She has a map in her hand and looks worried.'),
      },
      { kind: 'line', speaker: 'jana', mood: 'happy', text: english('Good morning! Can we help you?') },
      {
        kind: 'line',
        speaker: 'paul',
        text: english('Are you looking for the museum? The bus number five goes there.'),
      },
      {
        kind: 'narration',
        text: english(
          'The woman smiles. She says she wants the town hall. Jana draws a small map on a piece of paper.',
        ),
      },
      {
        kind: 'line',
        speaker: 'jana',
        text: english('Look, it is easy. The bus stops here, and the town hall is next to the park.'),
      },
      {
        kind: 'narration',
        text: english(
          'Finally the red bus arrives. The driver says sorry. He had a flat tyre. Paul helps the woman with her bag.',
        ),
      },
      {
        kind: 'line',
        speaker: 'paul',
        mood: 'happy',
        text: english('Now we can sit in the cool bus and enjoy the ride.'),
      },
      { kind: 'line', speaker: 'jana', text: english('{name}, do you like to travel by bus?') },
      {
        kind: 'reply',
        to: 'jana',
        options: [
          english('Yes, I like looking out of the window.'),
          english('No, I only fly in a bathtub.'),
          english('I prefer to walk on my hands.'),
        ],
      },
      {
        kind: 'question',
        prompt: english('What are Jana and Paul waiting for?'),
        options: [english('The red bus'), english('A train to London'), english('A yellow taxi')],
      },
      {
        kind: 'question',
        prompt: english('Why is the bus late?'),
        options: [english('It had a flat tyre.'), english('The driver is sleeping.'), english('It is Sunday.')],
      },
      {
        kind: 'question',
        prompt: english('Who asks them for help?'),
        options: [english('A woman with a big bag'), english('A man with a dog'), english('A small child')],
      },
      {
        kind: 'question',
        prompt: english('Where does the woman want to go?'),
        options: [english('To the town hall'), english('To the beach'), english('To the airport')],
      },
      {
        kind: 'question',
        prompt: english('How does Jana help her?'),
        options: [
          english('She draws a small map.'),
          english('She gives her a bike.'),
          english('She calls the museum.'),
        ],
      },
    ],
  },
  {
    id: 'a1-english-pet-shop',
    level: 'a1',
    scene: 'shop',
    cast: ['kim', 'oma'],
    languages: ['en'],
    title: english('The Little Fish'),
    beats: [
      {
        kind: 'narration',
        text: english("Kim and Grandma go into a small pet shop. They want to buy a fish for Kim's room."),
      },
      {
        kind: 'line',
        speaker: 'kim',
        mood: 'happy',
        text: english('Look, Grandma! A fish with orange fins and a black spot!'),
      },
      {
        kind: 'line',
        speaker: 'oma',
        text: english('It is beautiful. But a fish needs clean water and food every day.'),
      },
      { kind: 'line', speaker: 'kim', text: english('I know. I have a book about fish at home.') },
      {
        kind: 'narration',
        text: english(
          'The shopkeeper gives Kim a round glass bowl and a small bag of fish food. He also gives her a net and a green plant.',
        ),
      },
      { kind: 'line', speaker: 'oma', text: english('A plant makes the water better. What will you call the fish?') },
      {
        kind: 'line',
        speaker: 'kim',
        text: english('I will call it Fips. Fips is a good name for a small brave fish.'),
      },
      {
        kind: 'narration',
        text: english(
          'At home, Kim puts water in the bowl. Grandma holds the bag and Fips swims into the new home. The fish turns around once and shows its orange fins.',
        ),
      },
      {
        kind: 'line',
        speaker: 'kim',
        mood: 'happy',
        text: english('Welcome, Fips! I will give you food every morning.'),
      },
      {
        kind: 'line',
        speaker: 'oma',
        text: english('And I will help you change the water. A fish is a small pet, but it is still a big promise.'),
      },
      { kind: 'line', speaker: 'kim', text: english('{name}, what pet would you like?') },
      {
        kind: 'reply',
        to: 'kim',
        options: [
          english('I would like a small fish or a rabbit.'),
          english('I want a pet cloud that never rains.'),
          english('I would like a pet rock that sings opera.'),
        ],
      },
      {
        kind: 'question',
        prompt: english('Where do Kim and Grandma go?'),
        options: [english('To a pet shop'), english('To a bakery'), english('To the station')],
      },
      {
        kind: 'question',
        prompt: english('What fish does Kim choose?'),
        options: [
          english('A fish with orange fins and a black spot'),
          english('A blue fish with three eyes'),
          english('No fish at all'),
        ],
      },
      {
        kind: 'question',
        prompt: english('What does the shopkeeper give her?'),
        options: [
          english('A bowl, food, a net and a plant'),
          english('A dog house and a ball'),
          english('A bicycle and a hat'),
        ],
      },
      {
        kind: 'question',
        prompt: english('What is the fish called?'),
        options: [english('Fips'), english('Lilith'), english('Blitz')],
      },
      {
        kind: 'question',
        prompt: english('What promise does Grandma mention?'),
        options: [
          english('A fish needs food and clean water every day.'),
          english('A fish can walk on Sundays.'),
          english('A fish eats only cake.'),
        ],
      },
    ],
  },
  {
    id: 'a2-english-postcard-town',
    level: 'a2',
    scene: 'town',
    cast: ['tom', 'sabine'],
    languages: ['en'],
    title: english('A Postcard from the Wrong Town'),
    beats: [
      {
        kind: 'narration',
        text: english(
          'Tom checks the post box after breakfast. There is a postcard with a picture of a lighthouse and the words "Greetings from St Ives".',
        ),
      },
      {
        kind: 'line',
        speaker: 'tom',
        text: english(
          'Sabine, look! This postcard is for someone called Mrs Clarkson in Newquay Road, but it came to our house in Newquay Lane.',
        ),
      },
      {
        kind: 'line',
        speaker: 'sabine',
        text: english('Then we should find the right address. Mrs Clarkson is probably waiting for it.'),
      },
      {
        kind: 'narration',
        text: english(
          'They read the address again. The house number is right, but the street is Newquay Road, not their own Newquay Lane.',
        ),
      },
      {
        kind: 'line',
        speaker: 'tom',
        mood: 'curious',
        text: english(
          'So the sender wrote Newquay Lane instead of Newquay Road! Our little lane got the postcard by mistake.',
        ),
      },
      {
        kind: 'line',
        speaker: 'sabine',
        mood: 'laughing',
        text: english('Both streets exist, and they look almost the same on the map. What a coincidence!'),
      },
      {
        kind: 'narration',
        text: english(
          'Tom finds an old map in the drawer. The Newquay Road is near the harbour; the Newquay Lane is behind the library.',
        ),
      },
      {
        kind: 'line',
        speaker: 'sabine',
        text: english('We can walk to Newquay Road after lunch and bring the postcard to Mrs Clarkson.'),
      },
      {
        kind: 'narration',
        text: english(
          'Newquay Road is near the harbour. They find a small house with a blue door. Mrs Clarkson opens it and smiles when she sees the lighthouse.',
        ),
      },
      {
        kind: 'line',
        speaker: 'tom',
        mood: 'happy',
        text: english('We have a postcard for you, Mrs Clarkson. It went to our lane by mistake.'),
      },
      {
        kind: 'line',
        speaker: 'sabine',
        text: english('Now you can send a reply to your cousin. The lighthouse picture is lovely.'),
      },
      { kind: 'line', speaker: 'tom', text: english('{name}, have you ever sent a letter to the wrong address?') },
      {
        kind: 'reply',
        to: 'tom',
        options: [
          english('Yes, once I sent a birthday card to the wrong street.'),
          english('No, I send letters only to the moon.'),
          english('I sent my lunchbox to the bus driver.'),
        ],
      },
      {
        kind: 'question',
        prompt: english('What does Tom find in the post box?'),
        options: [
          english('A postcard for Mrs Clarkson'),
          english('A parcel from St Ives'),
          english('A letter from the library'),
        ],
      },
      {
        kind: 'question',
        prompt: english('Why did the postcard arrive in the wrong street?'),
        options: [
          english('The sender wrote Newquay Lane instead of Newquay Road.'),
          english('The postman lost his glasses.'),
          english('Mrs Clarkson moved to the moon.'),
        ],
      },
      {
        kind: 'question',
        prompt: english('Where do Tom and Sabine go after lunch?'),
        options: [english('To Newquay Road near the harbour'), english('To the airport'), english('To St Ives')],
      },
      {
        kind: 'question',
        prompt: english('Who opens the door at Newquay Road?'),
        options: [english('Mrs Clarkson'), english('A tourist guide'), english('The sender of the postcard')],
      },
      {
        kind: 'question',
        prompt: english('What do they tell Mrs Clarkson?'),
        options: [
          english('That her postcard arrived in the wrong street'),
          english('That the postcard is for sale'),
          english('That she must move to Newquay Lane'),
        ],
      },
    ],
  },
  {
    id: 'a2-english-charity-run',
    level: 'a2',
    scene: 'park',
    cast: ['leo', 'paul', 'jana'],
    languages: ['en'],
    title: english('The Charity Run'),
    beats: [
      {
        kind: 'narration',
        text: english(
          'Leo, Paul and Jana want to run five kilometres for the new school library. They have trained every Tuesday and Thursday for six weeks.',
        ),
      },
      {
        kind: 'line',
        speaker: 'jana',
        mood: 'happy',
        text: english('Tomorrow is the big day. We need to drink water and sleep well.'),
      },
      {
        kind: 'line',
        speaker: 'leo',
        text: english('And I must find my running socks. Without them, my feet will be sad.'),
      },
      {
        kind: 'narration',
        text: english(
          'On Sunday morning, more than two hundred people stand at the start. The sun is bright and the birds are loud in the trees.',
        ),
      },
      { kind: 'line', speaker: 'paul', text: english('I will run slowly at the beginning. My knee hurt last week.') },
      { kind: 'line', speaker: 'jana', text: english('Good plan. We stay together, and nobody runs too fast.') },
      {
        kind: 'narration',
        text: english(
          'After two kilometres, Leo stops. He looks at his shoe and sighs. The sole of his old trainer has opened like a mouth.',
        ),
      },
      { kind: 'line', speaker: 'leo', mood: 'sad', text: english('Oh no! My shoe is broken.') },
      {
        kind: 'line',
        speaker: 'paul',
        text: english('Take my spare laces. If we tie them around your shoe, you can finish.'),
      },
      {
        kind: 'narration',
        text: english(
          'Jana wraps the lace twice around the shoe. Paul makes a strong knot. Leo takes three deep breaths and tries a step.',
        ),
      },
      { kind: 'line', speaker: 'leo', mood: 'happy', text: english('It works! Let us finish together.') },
      {
        kind: 'narration',
        text: english(
          'They cross the finishing line arm in arm. People clap, and the school library receives enough money for new books and a reading corner.',
        ),
      },
      { kind: 'line', speaker: 'jana', text: english('{name}, have you ever taken part in a race?') },
      {
        kind: 'reply',
        to: 'jana',
        options: [
          english('Yes, I ran a race at school last year.'),
          english('No, I only race against my alarm clock.'),
          english('I ran a race in a submarine once.'),
        ],
      },
      {
        kind: 'question',
        prompt: english('Why do they run five kilometres?'),
        options: [
          english('To raise money for the school library'),
          english('To catch a train'),
          english("To find Leo's socks"),
        ],
      },
      {
        kind: 'question',
        prompt: english('How did they train?'),
        options: [
          english('Every Tuesday and Thursday for six weeks'),
          english('Every morning for one day'),
          english('They did not train at all'),
        ],
      },
      {
        kind: 'question',
        prompt: english('What happens to Leo after two kilometres?'),
        options: [
          english('The sole of his shoe opens.'),
          english('He forgets his name.'),
          english('He wins the race alone.'),
        ],
      },
      {
        kind: 'question',
        prompt: english('How does Paul help Leo?'),
        options: [
          english('He gives him spare laces to tie around the shoe.'),
          english('He carries Leo on his back.'),
          english('He buys a new shoe from a tree.'),
        ],
      },
      {
        kind: 'question',
        prompt: english('How do they cross the finishing line?'),
        options: [english('Together, arm in arm'), english('One by one, alone'), english('On a bicycle')],
      },
    ],
  },
  {
    id: 'a2-english-storm-market',
    level: 'a2',
    scene: 'market',
    cast: ['oma', 'tom'],
    languages: ['en'],
    title: english('The Storm at the Market'),
    beats: [
      {
        kind: 'narration',
        text: english(
          'Grandma and Tom are shopping at the market. Tom carries a box of tomatoes, and Grandma has a bag full of fresh bread.',
        ),
      },
      {
        kind: 'line',
        speaker: 'oma',
        mood: 'happy',
        text: english('The tomatoes look wonderful. We can make soup for the whole family.'),
      },
      { kind: 'line', speaker: 'tom', text: english('And I bought cheese and apples too. My bag is already heavy.') },
      {
        kind: 'narration',
        text: english('Suddenly the sky becomes dark. A strong wind blows the paper tablecloth from the fruit stall.'),
      },
      { kind: 'line', speaker: 'oma', text: english('Look at those black clouds! We should find a roof quickly.') },
      {
        kind: 'narration',
        text: english('The first drops of rain fall on the tomatoes. Tom takes off his jacket and covers the box.'),
      },
      {
        kind: 'line',
        speaker: 'tom',
        mood: 'worried',
        text: english('Run to the café at the corner! I will carry the vegetables.'),
      },
      {
        kind: 'narration',
        text: english('The café owner opens the door and smiles. "Come in! The storm will pass in ten minutes."'),
      },
      {
        kind: 'line',
        speaker: 'oma',
        text: english('Thank you. We have bread and tomatoes. We can make a small picnic here!'),
      },
      {
        kind: 'line',
        speaker: 'tom',
        mood: 'happy',
        text: english('Good idea. The café owner gives us plates and warm tea.'),
      },
      {
        kind: 'narration',
        text: english(
          'Outside the thunder rolls over the roofs. Inside, Grandma cuts the bread and Tom puts slices of tomato on top. The café guests smile and share their cheese.',
        ),
      },
      { kind: 'line', speaker: 'oma', text: english('{name}, what do you do when a storm surprises you?') },
      {
        kind: 'reply',
        to: 'oma',
        options: [
          english('I look for a dry place and wait with friends.'),
          english('I stand under a tree and sing.'),
          english('I throw my umbrella away and dance.'),
        ],
      },
      {
        kind: 'question',
        prompt: english('What are Grandma and Tom buying?'),
        options: [english('Vegetables and bread'), english('Books and maps'), english('Shoes and hats')],
      },
      {
        kind: 'question',
        prompt: english('What happens when the sky becomes dark?'),
        options: [
          english('A strong wind starts and it begins to rain.'),
          english('The sun becomes hotter.'),
          english('A cat takes all the tomatoes.'),
        ],
      },
      {
        kind: 'question',
        prompt: english('How does Tom protect the tomatoes?'),
        options: [
          english('He covers the box with his jacket.'),
          english('He puts them in his shoe.'),
          english('He eats all of them quickly.'),
        ],
      },
      {
        kind: 'question',
        prompt: english('Where do they wait for the storm to pass?'),
        options: [
          english('In the café at the corner'),
          english('At the bus station'),
          english('Under the tomato stall'),
        ],
      },
      {
        kind: 'question',
        prompt: english('What do they do inside the café?'),
        options: [
          english('They make a small picnic with bread and tomatoes.'),
          english('They sleep on the floor.'),
          english('They call the police.'),
        ],
      },
    ],
  },
  {
    id: 'a2-english-family-photo',
    level: 'a2',
    scene: 'home',
    cast: ['oma', 'mia'],
    languages: ['en'],
    title: english('The Old Family Photo'),
    beats: [
      {
        kind: 'narration',
        text: english(
          'Mia is cleaning the cupboard when she finds a small wooden box. Inside is an old black-and-white photo of a family in front of a shop.',
        ),
      },
      { kind: 'line', speaker: 'mia', mood: 'curious', text: english('Grandma, come and look! Who are these people?') },
      {
        kind: 'line',
        speaker: 'oma',
        text: english('Oh, that is my grandmother and my great-uncle. They lived in a small village near the sea.'),
      },
      { kind: 'line', speaker: 'mia', text: english('And whose shop is that? It says "Baker" on the window.') },
      {
        kind: 'line',
        speaker: 'oma',
        mood: 'happy',
        text: english("It was my great-grandfather's bakery. He opened it in 1932."),
      },
      {
        kind: 'narration',
        text: english(
          'Mia turns the photo over. On the back, someone wrote a date and a name: "Summer 1950, Anna and Paul".',
        ),
      },
      { kind: 'line', speaker: 'mia', text: english('Anna is your grandmother?') },
      {
        kind: 'line',
        speaker: 'oma',
        text: english('Yes. She always wore a blue dress when she worked in the bakery.'),
      },
      {
        kind: 'narration',
        text: english(
          'Mia goes to the computer and searches for the village. She finds an old website about local bakeries.',
        ),
      },
      {
        kind: 'line',
        speaker: 'mia',
        mood: 'surprised',
        text: english('Grandma, there is a photo of the same shop on this website! The bakery still exists.'),
      },
      { kind: 'line', speaker: 'oma', text: english('Really? Then we must visit it this summer.') },
      {
        kind: 'narration',
        text: english(
          'They buy train tickets and plan the trip. Mia puts the old photo in a new frame and hangs it on the wall.',
        ),
      },
      { kind: 'line', speaker: 'mia', text: english('{name}, do you have old photos in your family?') },
      {
        kind: 'reply',
        to: 'mia',
        options: [
          english('Yes, we have a big box of old photos at home.'),
          english('No, my family never learned to draw.'),
          english('We keep photos only in the fridge.'),
        ],
      },
      {
        kind: 'question',
        prompt: english('What does Mia find in the cupboard?'),
        options: [english('An old family photo in a wooden box'), english('A new phone'), english('A box of tomatoes')],
      },
      {
        kind: 'question',
        prompt: english('Who is in the photo?'),
        options: [
          english("Grandma's grandmother and great-uncle"),
          english('Mia and Tom at school'),
          english('Grandma and her teacher'),
        ],
      },
      {
        kind: 'question',
        prompt: english('What was the shop in the photo?'),
        options: [english('A bakery'), english('A library'), english('A train station')],
      },
      {
        kind: 'question',
        prompt: english('What does Mia find on the computer?'),
        options: [
          english('The same bakery on a local website'),
          english('A video game about bread'),
          english('A train timetable from 1932'),
        ],
      },
      {
        kind: 'question',
        prompt: english('What do they plan to do in summer?'),
        options: [
          english('Visit the village and the bakery'),
          english('Bake a cake in the cupboard'),
          english('Move to a new city'),
        ],
      },
    ],
  },
  {
    id: 'b1-english-radio-hour',
    level: 'b1',
    scene: 'school',
    cast: ['becker', 'jana'],
    languages: ['en'],
    title: english('The School Radio Hour'),
    beats: [
      {
        kind: 'narration',
        text: english(
          'On Friday afternoon, the school radio club prepares its first live show. Jana is the presenter, and Mr Becker is the teacher who looks after the equipment.',
        ),
      },
      {
        kind: 'line',
        speaker: 'becker',
        text: english('Jana, the microphone is on. Can you hear your own voice in the headphones?'),
      },
      { kind: 'line', speaker: 'jana', mood: 'happy', text: english('Yes! It sounds much louder than in my head.') },
      {
        kind: 'line',
        speaker: 'becker',
        text: english('That is normal. Speak slowly and imagine you are telling a friend about your day.'),
      },
      {
        kind: 'narration',
        text: english(
          'Jana reads the news: a new chess club, the school garden and a lost blue scarf. Then the music stops suddenly.',
        ),
      },
      {
        kind: 'line',
        speaker: 'jana',
        mood: 'worried',
        text: english('Mr Becker, the music player is not working! What shall we do?'),
      },
      {
        kind: 'line',
        speaker: 'becker',
        text: english('You are a presenter, not a music machine. Tell the listeners a story while I check the cable.'),
      },
      {
        kind: 'narration',
        text: english(
          'Jana takes a deep breath. She tells the story of the day the school cat climbed onto the roof and refused to come down.',
        ),
      },
      {
        kind: 'line',
        speaker: 'jana',
        mood: 'laughing',
        text: english('And do you know who finally rescued her? The head teacher, with a chair and a tin of fish!'),
      },
      {
        kind: 'narration',
        text: english(
          'The cable is fixed, the music returns, and the phone begins to ring. Students from the next classroom say they loved the story.',
        ),
      },
      {
        kind: 'line',
        speaker: 'becker',
        mood: 'happy',
        text: english('You see? A blank moment on air is only a pause. The mistake was mine, not yours.'),
      },
      { kind: 'line', speaker: 'jana', text: english('{name}, what would you talk about on a school radio show?') },
      {
        kind: 'reply',
        to: 'jana',
        options: [
          english('I would tell a funny story about our class.'),
          english('I would read the names of vegetables.'),
          english('I would say nothing for an hour.'),
        ],
      },
      {
        kind: 'question',
        prompt: english('What is the school radio club doing?'),
        options: [
          english('Preparing its first live show'),
          english('Buying new microphones'),
          english('Closing the school library'),
        ],
      },
      {
        kind: 'question',
        prompt: english('What happens when Jana reads the news?'),
        options: [
          english('The music player stops working.'),
          english('The microphone falls on the floor.'),
          english('The school cat enters the studio.'),
        ],
      },
      {
        kind: 'question',
        prompt: english('What does Becker tell Jana to do?'),
        options: [
          english('Tell the listeners a story while he checks the cable.'),
          english('Stop the show and go home.'),
          english('Play music on her phone.'),
        ],
      },
      {
        kind: 'question',
        prompt: english('Which story does Jana tell?'),
        options: [
          english('How the head teacher rescued the school cat with fish.'),
          english('How she ran five kilometres for a library.'),
          english('How her grandfather baked bread.'),
        ],
      },
      {
        kind: 'question',
        prompt: english("What is Becker's advice about mistakes on air?"),
        options: [
          english('A pause is not the end of the world.'),
          english('You should always shout at the machine.'),
          english('It is better never to speak live.'),
        ],
      },
    ],
  },
  {
    id: 'b1-english-clothes-swap',
    level: 'b1',
    scene: 'town',
    cast: ['sabine', 'kim'],
    languages: ['en'],
    title: english('The Clothes Swap'),
    beats: [
      {
        kind: 'narration',
        text: english(
          'Sabine and Kim are setting up the first clothes swap in the town hall. People bring clothes they no longer wear and take home something new to them.',
        ),
      },
      {
        kind: 'line',
        speaker: 'sabine',
        mood: 'happy',
        text: english('Look at all these shirts and jackets. We have already collected over three hundred pieces.'),
      },
      {
        kind: 'line',
        speaker: 'kim',
        text: english('And nothing costs money. You bring one thing and choose another one.'),
      },
      {
        kind: 'line',
        speaker: 'sabine',
        text: english(
          'Exactly. Fast fashion produces tonnes of waste, and many good clothes are thrown away after one season.',
        ),
      },
      {
        kind: 'narration',
        text: english(
          'An elderly man arrives with a winter coat. He is unsure which size he needs, so Kim measures his shoulders with a yellow tape.',
        ),
      },
      {
        kind: 'line',
        speaker: 'kim',
        text: english('This green coat fits you well. And it has deep pockets for your gloves.'),
      },
      {
        kind: 'line',
        speaker: 'sabine',
        text: english('We also have a sewing corner. My neighbour repairs zips and hems free of charge.'),
      },
      {
        kind: 'narration',
        text: english(
          'A student finds a blue dress for a job interview. At the sewing table, a button is replaced and the hem is shortened in ten minutes.',
        ),
      },
      {
        kind: 'line',
        speaker: 'kim',
        mood: 'happy',
        text: english('She looks so happy! She would never have found such a dress in a normal shop.'),
      },
      {
        kind: 'line',
        speaker: 'sabine',
        text: english("The next swap is in April. We will also organise a children's corner and a book table."),
      },
      {
        kind: 'narration',
        text: english(
          "At five o'clock, almost everything is gone. A few bags of clothes remain, and Sabine takes them to the charity shop.",
        ),
      },
      { kind: 'line', speaker: 'kim', text: english('{name}, do you ever swap clothes with friends?') },
      {
        kind: 'reply',
        to: 'kim',
        options: [
          english('Yes, my cousin and I often exchange jackets.'),
          english('No, I only buy clothes made of ice.'),
          english('I swap clothes only with my bicycle.'),
        ],
      },
      {
        kind: 'question',
        prompt: english('What is happening in the town hall?'),
        options: [
          english('A clothes swap'),
          english('A fashion show with new clothes'),
          english('A concert by a local band'),
        ],
      },
      {
        kind: 'question',
        prompt: english('How does the clothes swap work?'),
        options: [
          english('People bring clothes and take other clothes for free.'),
          english('People pay ten euros for each jacket.'),
          english('People must wear one piece for a year.'),
        ],
      },
      {
        kind: 'question',
        prompt: english('What does Kim find for the elderly man?'),
        options: [
          english('A green coat with deep pockets'),
          english('A blue dress for an interview'),
          english('A pair of winter boots'),
        ],
      },
      {
        kind: 'question',
        prompt: english('What happens in the sewing corner?'),
        options: [
          english('A button is replaced and a hem is shortened.'),
          english('People learn to paint walls.'),
          english('New clothes are produced quickly.'),
        ],
      },
      {
        kind: 'question',
        prompt: english('What are they planning for April?'),
        options: [
          english("Another swap with a children's corner and a book table"),
          english('To close the town hall for a year'),
          english('To sell all the clothes online'),
        ],
      },
    ],
  },
  {
    id: 'b1-english-sailing-lesson',
    level: 'b1',
    scene: 'beach',
    cast: ['hans', 'leo'],
    languages: ['en'],
    title: english('Learning to Sail'),
    beats: [
      {
        kind: 'narration',
        text: english(
          "Hans takes Leo out on the sea in a small sailing boat. It is Leo's first lesson, and the wind is gentle.",
        ),
      },
      {
        kind: 'line',
        speaker: 'hans',
        text: english('Before we start, put on your life jacket and check that the rope is not tied to the boat.'),
      },
      { kind: 'line', speaker: 'leo', mood: 'curious', text: english('Why must the rope be free?') },
      {
        kind: 'line',
        speaker: 'hans',
        text: english('If the wind changes, the sail must move. A loose rope gives us control.'),
      },
      {
        kind: 'narration',
        text: english(
          'Hans explains how to hold the tiller and how to watch the sail. Leo tries to keep the boat straight.',
        ),
      },
      { kind: 'line', speaker: 'leo', text: english('The boat is turning left even when I do not want it to!') },
      {
        kind: 'line',
        speaker: 'hans',
        mood: 'happy',
        text: english('You are doing well. The wind wants the boat, too. You must listen to it with your hands.'),
      },
      {
        kind: 'narration',
        text: english(
          'After an hour, a stronger gust hits the sail. The boat leans to one side, and water splashes over the edge. Leo grabs the rope.',
        ),
      },
      { kind: 'line', speaker: 'leo', mood: 'worried', text: english('Are we going to sink?') },
      {
        kind: 'line',
        speaker: 'hans',
        text: english('No, the boat wants to stand up again. Let the sail out a little and hold the tiller straight.'),
      },
      {
        kind: 'narration',
        text: english(
          'Leo does as Hans says. Slowly the boat becomes calm again, and they sail back towards the harbour.',
        ),
      },
      { kind: 'line', speaker: 'leo', mood: 'happy', text: english('That was scary and wonderful at the same time!') },
      { kind: 'line', speaker: 'hans', text: english('{name}, would you like to learn to sail one day?') },
      {
        kind: 'reply',
        to: 'hans',
        options: [
          english('Yes, I would like to try it on a calm day.'),
          english('No, I prefer sailing in a bathtub.'),
          english('I would only sail if the sea were made of soup.'),
        ],
      },
      {
        kind: 'question',
        prompt: english("What is Leo's first sailing lesson about?"),
        options: [
          english('Holding the tiller and watching the sail'),
          english('Cooking fish on the boat'),
          english('Swimming to the other side of the sea'),
        ],
      },
      {
        kind: 'question',
        prompt: english('Why must the rope be free?'),
        options: [
          english('The sail must be able to move when the wind changes.'),
          english('The boat needs a tail.'),
          english('To tie Leo to the harbour.'),
        ],
      },
      {
        kind: 'question',
        prompt: english('What happens when a stronger gust hits the sail?'),
        options: [
          english('The boat leans and water splashes in.'),
          english('The boat flies into the air.'),
          english('Hans falls asleep.'),
        ],
      },
      {
        kind: 'question',
        prompt: english('How does Hans calm the boat?'),
        options: [
          english('He lets the sail out and holds the tiller straight.'),
          english('He jumps into the sea.'),
          english('He calls the coast guard.'),
        ],
      },
      {
        kind: 'question',
        prompt: english('How does Leo feel at the end?'),
        options: [
          english('Scared and happy at the same time'),
          english('Bored and sleepy'),
          english('Angry with Hans'),
        ],
      },
    ],
  },
  {
    id: 'b1-english-lost-parcel',
    level: 'b1',
    scene: 'flat',
    cast: ['kumar', 'mia'],
    languages: ['en'],
    title: english('The Lost Parcel'),
    beats: [
      {
        kind: 'narration',
        text: english(
          'Kumar orders a new headset for his online language course. The delivery service says it will arrive on Tuesday between nine and twelve.',
        ),
      },
      {
        kind: 'line',
        speaker: 'kumar',
        text: english('Mia, I have to go to the language school at ten. Can you look after the door for me?'),
      },
      { kind: 'line', speaker: 'mia', text: english('Of course. I am working from home today.') },
      {
        kind: 'narration',
        text: english(
          'At half past eleven, the doorbell rings. Mia opens the door, but there is nobody there. Only a small brown parcel lies on the mat.',
        ),
      },
      { kind: 'line', speaker: 'mia', text: english('Kumar! Your parcel is here. It is lighter than I expected.') },
      {
        kind: 'line',
        speaker: 'kumar',
        mood: 'curious',
        text: english('That is strange. A headset should be heavier. Let us open it.'),
      },
      {
        kind: 'narration',
        text: english(
          'Inside the box is a pink teapot with a note: "For the flat with the green door, number 14." Kumar lives at number 14, but the label says 41.',
        ),
      },
      {
        kind: 'line',
        speaker: 'mia',
        mood: 'laughing',
        text: english(
          'The parcel was meant for our neighbours at number 41, with the blue door. The numbers were swapped!',
        ),
      },
      {
        kind: 'line',
        speaker: 'kumar',
        text: english('We should bring the teapot to them. Maybe our parcel is there too.'),
      },
      {
        kind: 'narration',
        text: english(
          'At number 41, an older woman opens the door. She has a brown box in her hands and smiles when she sees the teapot.',
        ),
      },
      { kind: 'line', speaker: 'kumar', mood: 'happy', text: english("I think we have each other's parcels!") },
      {
        kind: 'narration',
        text: english(
          'They swap the boxes and laugh together. The woman invites them for tea in the afternoon, and Kumar promises to bring biscuits.',
        ),
      },
      { kind: 'line', speaker: 'mia', text: english('What would you do if you received the wrong parcel?') },
      {
        kind: 'reply',
        to: 'mia',
        options: [
          english('I would bring it to the right address.'),
          english('I would keep it and tell nobody.'),
          english('I would pretend it was my birthday present.'),
        ],
      },
      {
        kind: 'question',
        prompt: english('What does Kumar order online?'),
        options: [english('A new headset'), english('A pink teapot'), english('A box of biscuits')],
      },
      {
        kind: 'question',
        prompt: english('What does Mia find on the mat?'),
        options: [english('A small brown parcel'), english('A letter from the bank'), english('A lost cat')],
      },
      {
        kind: 'question',
        prompt: english("Why is the parcel not Kumar's?"),
        options: [
          english('The number 41 was printed instead of 14.'),
          english('It contains only empty paper.'),
          english('Kumar ordered a teapot by mistake.'),
        ],
      },
      {
        kind: 'question',
        prompt: english('What happens when they visit number 41?'),
        options: [
          english('They swap parcels with the neighbour.'),
          english('The neighbour calls the police.'),
          english('The door is locked forever.'),
        ],
      },
      {
        kind: 'question',
        prompt: english('What does Kumar promise to bring in the afternoon?'),
        options: [english('Biscuits for tea'), english('Another teapot'), english('A new door')],
      },
    ],
  },
  {
    id: 'b2-english-green-belt',
    level: 'b2',
    scene: 'park',
    cast: ['jana', 'fritz'],
    languages: ['en'],
    title: english('The Last Meadow'),
    beats: [
      {
        kind: 'narration',
        text: english(
          'A wild meadow lies between the town and the fields. It floods in winter, feeds bees in summer and has never been built on. Now a developer wants to build two hundred houses there.',
        ),
      },
      {
        kind: 'line',
        speaker: 'jana',
        text: english('The town needs affordable flats. We cannot simply say that every field must stay empty.'),
      },
      {
        kind: 'line',
        speaker: 'fritz',
        text: english(
          'I understand that. But this meadow holds the rainwater away from the streets. If you cover it with concrete, the water will go into basements instead.',
        ),
      },
      {
        kind: 'line',
        speaker: 'jana',
        text: english('The developer promises gardens on every roof and a drainage system under the new houses.'),
      },
      {
        kind: 'line',
        speaker: 'fritz',
        text: english(
          'A roof garden is not a meadow. Bees and birds need wildflowers and old grass, not a lawn on a roof.',
        ),
      },
      {
        kind: 'narration',
        text: english(
          'Jana and Fritz walk across the meadow. They count seventeen different kinds of wildflowers. Fritz points to a row of apple trees that his grandfather planted.',
        ),
      },
      {
        kind: 'line',
        speaker: 'jana',
        text: english(
          'Could we keep part of the meadow and build apartments only near the road? Smaller buildings would use less land.',
        ),
      },
      {
        kind: 'line',
        speaker: 'fritz',
        text: english('That would be better. But who will promise that the green part stays green ten years from now?'),
      },
      {
        kind: 'line',
        speaker: 'jana',
        text: english(
          'The town could buy the green strip and write a protection into the building plan. That is not a guarantee forever, but it is a strong legal step.',
        ),
      },
      {
        kind: 'narration',
        text: english(
          'At the council meeting, the proposal changes: one third of the meadow becomes a protected park, and the rest is built with smaller buildings and more shared gardens.',
        ),
      },
      {
        kind: 'line',
        speaker: 'fritz',
        text: english(
          'It is a compromise. Some of the wildflowers will disappear. But the heart of the meadow will remain.',
        ),
      },
      {
        kind: 'line',
        speaker: 'jana',
        mood: 'happy',
        text: english('And the bees will still have somewhere to go while the town has somewhere to live.'),
      },
      {
        kind: 'line',
        speaker: 'fritz',
        text: english('{name}, would you build houses on a meadow or protect it completely?'),
      },
      {
        kind: 'reply',
        to: 'fritz',
        options: [
          english('I would build smaller flats and protect the rest.'),
          english('I would build a castle for one duck.'),
          english('I would cover the meadow with parking spaces.'),
        ],
      },
      {
        kind: 'question',
        prompt: english('Why is the meadow important?'),
        options: [
          english('It absorbs floodwater and supports wildlife.'),
          english('It has a shopping centre on it.'),
          english('It is the only place for parking.'),
        ],
      },
      {
        kind: 'question',
        prompt: english('What does the developer promise?'),
        options: [
          english('Roof gardens and a drainage system'),
          english('To leave the whole meadow untouched'),
          english('To build only one house'),
        ],
      },
      {
        kind: 'question',
        prompt: english('Why does Fritz prefer wildflowers to roof lawns?'),
        options: [
          english('Wildflowers and old grass support bees and birds.'),
          english('Roof lawns are always illegal.'),
          english('Wildflowers are cheaper to buy.'),
        ],
      },
      {
        kind: 'question',
        prompt: english('What does the council finally decide?'),
        options: [
          english('One third becomes a protected park, with smaller buildings on the rest.'),
          english('The whole meadow is built on without parks.'),
          english('The meadow is turned into an airport.'),
        ],
      },
      {
        kind: 'question',
        prompt: english('How does Jana feel about the result?'),
        options: [
          english('She sees it as a workable compromise.'),
          english('She refuses to accept anything.'),
          english('She wants to tear up the plan.'),
        ],
      },
    ],
  },
  {
    id: 'b2-english-museum-after-dark',
    level: 'b2',
    scene: 'library',
    cast: ['kim', 'paul'],
    languages: ['en'],
    title: english('Museum After Dark'),
    beats: [
      {
        kind: 'narration',
        text: english(
          'The local museum opens its doors at eight in the evening for a "Night at the Museum" event. Kim and Paul are writing a report for the town magazine.',
        ),
      },
      {
        kind: 'line',
        speaker: 'kim',
        mood: 'happy',
        text: english('Look at the queue! I expected twenty visitors, not two hundred.'),
      },
      {
        kind: 'line',
        speaker: 'paul',
        text: english(
          'The museum has been in the news since it improved its accessibility. They now offer sign language tours and quiet hours.',
        ),
      },
      {
        kind: 'narration',
        text: english(
          'In the entrance hall, visitors receive lanterns. The lights in the exhibition rooms are low, so the objects glow behind the glass.',
        ),
      },
      {
        kind: 'line',
        speaker: 'kim',
        text: english('This is clever. The darkness makes people slow down and look more carefully.'),
      },
      {
        kind: 'line',
        speaker: 'paul',
        text: english(
          'They also removed three glass cases because visitors in wheelchairs could not see the upper shelves.',
        ),
      },
      {
        kind: 'narration',
        text: english(
          "A guide signs the story of a Roman coin while a colleague speaks simultaneously into a small microphone. Paul watches the visitors' faces, not the coin.",
        ),
      },
      {
        kind: 'line',
        speaker: 'paul',
        text: english(
          'Accessible design does not make an exhibition simpler. It makes it deeper, because more people can take part.',
        ),
      },
      {
        kind: 'line',
        speaker: 'kim',
        text: english(
          "But the ticket price was raised to pay for the changes. A families' association complains that museums should be free.",
        ),
      },
      {
        kind: 'line',
        speaker: 'paul',
        text: english('Perhaps every museum should have free evenings and a fund so that schools can always come.'),
      },
      {
        kind: 'narration',
        text: english(
          "At ten o'clock, the lanterns are put out. On the way to the exit, a group of children draws the objects they remember in the dark.",
        ),
      },
      { kind: 'line', speaker: 'kim', mood: 'happy', text: english('That is the best review I have seen all year.') },
      { kind: 'line', speaker: 'paul', text: english('{name}, what would make a museum more welcoming for you?') },
      {
        kind: 'reply',
        to: 'paul',
        options: [
          english('Quiet hours and hands-on objects I can touch.'),
          english('A closed door with no sign.'),
          english('A rule that visitors must not ask questions.'),
        ],
      },
      {
        kind: 'question',
        prompt: english('Why are Kim and Paul at the museum?'),
        options: [
          english('They are writing a report for the town magazine.'),
          english('They are selling lanterns.'),
          english('They work as security guards.'),
        ],
      },
      {
        kind: 'question',
        prompt: english('Why has the museum been in the news?'),
        options: [
          english('It improved accessibility with sign language tours and quiet hours.'),
          english('It closed its doors for a year.'),
          english('It sold all its Roman coins.'),
        ],
      },
      {
        kind: 'question',
        prompt: english('Why did the museum remove three glass cases?'),
        options: [
          english('Visitors in wheelchairs could not see the upper shelves.'),
          english('The cases were full of water.'),
          english('The cases were too expensive to clean.'),
        ],
      },
      {
        kind: 'question',
        prompt: english('What does Paul think about accessible design?'),
        options: [
          english('It makes the exhibition deeper by letting more people take part.'),
          english('It makes museums too simple.'),
          english('It is only useful for children.'),
        ],
      },
      {
        kind: 'question',
        prompt: english('What suggestion does Paul make about tickets?'),
        options: [
          english('Free evenings and a school fund'),
          english('A ticket price of one hundred euros'),
          english('No tickets at all, and no museum either'),
        ],
      },
    ],
  },
  {
    id: 'b2-english-robotics-workshop',
    level: 'b2',
    scene: 'workshop',
    cast: ['simon', 'jana'],
    languages: ['en'],
    title: english('The Robot That Learned to Share'),
    beats: [
      {
        kind: 'narration',
        text: english(
          'In the engineering lab, Simon and Jana are testing a small delivery robot. The robot must carry tools from one table to another without hitting people.',
        ),
      },
      {
        kind: 'line',
        speaker: 'jana',
        text: english(
          'The sensor works, but the robot stops every time someone walks into the room. It is too polite.',
        ),
      },
      {
        kind: 'line',
        speaker: 'simon',
        text: english(
          'It is not politeness. The algorithm treats every person as an obstacle and waits until the room is empty.',
        ),
      },
      {
        kind: 'line',
        speaker: 'jana',
        mood: 'curious',
        text: english('So it is safe, but not useful. Can we teach it to move around people slowly?'),
      },
      {
        kind: 'narration',
        text: english(
          'Simon writes a rule: if a person comes within one metre, reduce speed; if the person stops, wait two seconds and then choose a new path.',
        ),
      },
      {
        kind: 'line',
        speaker: 'jana',
        text: english('What if two people stand close together? The robot might freeze in the middle.'),
      },
      {
        kind: 'line',
        speaker: 'simon',
        text: english(
          'Then it should ask for help with a small light and a beep. A machine is allowed to say that it does not know.',
        ),
      },
      {
        kind: 'narration',
        text: english(
          'They test the new rule. The robot carries a box of cables across the lab, slows down near a chair and turns smoothly around a student carrying coffee.',
        ),
      },
      {
        kind: 'line',
        speaker: 'jana',
        mood: 'happy',
        text: english('It worked! And nobody had to jump onto the table.'),
      },
      {
        kind: 'line',
        speaker: 'simon',
        text: english(
          'The most important line in the code is not about speed. It is the pause before the robot decides.',
        ),
      },
      {
        kind: 'narration',
        text: english(
          'In the afternoon, a primary school class visits the lab. The children give the robot a name, Rollo, and take turns placing a ball in its path.',
        ),
      },
      {
        kind: 'line',
        speaker: 'jana',
        text: english('{name}, if you designed a robot for your school, what job should it do?'),
      },
      {
        kind: 'reply',
        to: 'jana',
        options: [
          english('It could carry books too heavy for younger children.'),
          english('It could write all our tests for us.'),
          english('It could eat the school timetable.'),
        ],
      },
      {
        kind: 'question',
        prompt: english('What is the robot supposed to do?'),
        options: [
          english('Carry tools between tables without hitting people'),
          english('Clean the windows of the lab'),
          english('Teach children to play football'),
        ],
      },
      {
        kind: 'question',
        prompt: english('What problem does the first version have?'),
        options: [
          english('It stops whenever someone enters the room.'),
          english('It runs too fast and hits the walls.'),
          english('It refuses to carry boxes.'),
        ],
      },
      {
        kind: 'question',
        prompt: english('What rule does Simon add?'),
        options: [
          english('Slow down near people and wait before choosing a new path.'),
          english('Drive at full speed and ring a bell.'),
          english('Turn off the sensor when guests arrive.'),
        ],
      },
      {
        kind: 'question',
        prompt: english('What does the robot do when it cannot decide?'),
        options: [
          english('It asks for help with a light and a beep.'),
          english('It climbs onto the table.'),
          english('It deletes its own program.'),
        ],
      },
      {
        kind: 'question',
        prompt: english('What happens when the school class visits?'),
        options: [
          english('The children name the robot and test it with a ball.'),
          english('The children take the robot home.'),
          english('The robot hides under a desk.'),
        ],
      },
    ],
  },
  {
    id: 'b2-english-tenants-contract',
    level: 'b2',
    scene: 'flat',
    cast: ['mia', 'sabine'],
    languages: ['en'],
    title: english("The Tenants' Contract"),
    beats: [
      {
        kind: 'narration',
        text: english(
          "A letter arrives from the landlord of Mia's building. He plans to raise the rent by twelve percent next year and to charge extra for the garden.",
        ),
      },
      {
        kind: 'line',
        speaker: 'mia',
        mood: 'worried',
        text: english('Twelve percent! Many families in our building cannot pay that.'),
      },
      {
        kind: 'line',
        speaker: 'sabine',
        text: english(
          'The letter arrived on Friday, and the tenants have only until the end of next week to object. That is very short notice.',
        ),
      },
      { kind: 'line', speaker: 'mia', text: english('Can we simply refuse?') },
      {
        kind: 'line',
        speaker: 'sabine',
        text: english(
          'Not without a reason. The law says the rent must stay in line with similar flats in the area. We need evidence.',
        ),
      },
      {
        kind: 'narration',
        text: english(
          "Mia and Sabine print a table and go from door to door. Out of sixteen flats, eleven tenants want to join a tenants' association.",
        ),
      },
      {
        kind: 'line',
        speaker: 'sabine',
        text: english(
          'If we speak together, we have more weight. The landlord cannot ignore eleven households as easily as one.',
        ),
      },
      {
        kind: 'line',
        speaker: 'mia',
        text: english(
          'The garden has never been maintained by the landlord. The tenants planted the flowers and repaired the bench themselves.',
        ),
      },
      {
        kind: 'line',
        speaker: 'sabine',
        mood: 'happy',
        text: english(
          "Then we can offer a new contract: the rent rises by three percent, and the tenants' group takes care of the garden with a small budget.",
        ),
      },
      {
        kind: 'narration',
        text: english(
          'They meet the landlord in the courtyard. At first he is defensive, but Sabine brings the comparison prices and the photographs of the garden.',
        ),
      },
      {
        kind: 'line',
        speaker: 'sabine',
        text: english('You are not our enemy. We want a building where people can stay and look after what they love.'),
      },
      {
        kind: 'narration',
        text: english(
          'After two hours, the landlord agrees to the lower increase for one year and a written plan for the garden. The tenants cheer quietly in the stairwell.',
        ),
      },
      { kind: 'line', speaker: 'mia', text: english('{name}, what would you improve in your neighbourhood?') },
      {
        kind: 'reply',
        to: 'mia',
        options: [
          english('More benches, trees and places where neighbours can meet.'),
          english('Higher fences around every balcony.'),
          english('A giant clock that shouts the time.'),
        ],
      },
      {
        kind: 'question',
        prompt: english('What does the landlord want to do?'),
        options: [
          english('Raise the rent by twelve percent and charge extra for the garden'),
          english('Sell the building to the city'),
          english('Close the garden permanently'),
        ],
      },
      {
        kind: 'question',
        prompt: english('Why is the deadline a problem?'),
        options: [
          english('Tenants have only one week to object.'),
          english('The letter arrived after the new year.'),
          english('The landlord is on holiday.'),
        ],
      },
      {
        kind: 'question',
        prompt: english('What do Mia and Sabine gather?'),
        options: [
          english('Evidence from similar flats and support from eleven tenants'),
          english('New furniture for every flat'),
          english('Money to buy the whole building'),
        ],
      },
      {
        kind: 'question',
        prompt: english('What do they propose to the landlord?'),
        options: [
          english('A smaller rent increase while the tenants maintain the garden.'),
          english('To double the rent but paint the walls.'),
          english('To turn the garden into parking spaces.'),
        ],
      },
      {
        kind: 'question',
        prompt: english('What is the result of the meeting?'),
        options: [
          english('The landlord agrees to a lower increase for a year.'),
          english('The landlord moves into the building.'),
          english('The tenants move out immediately.'),
        ],
      },
    ],
  },
  {
    id: 'c1-english-language-school',
    level: 'c1',
    scene: 'library',
    cast: ['kumar', 'becker'],
    languages: ['en'],
    title: english('The Last Native Speaker'),
    beats: [
      {
        kind: 'narration',
        text: english(
          'In a side room of the town library, Kumar and Mr Becker listen to old recordings of a language spoken by fewer than forty people. The youngest fluent speaker is eighty-one years old.',
        ),
      },
      {
        kind: 'line',
        speaker: 'kumar',
        text: english(
          'The archive has three hundred hours of songs, prayers and everyday conversations. Yet no grammar book was ever written.',
        ),
      },
      {
        kind: 'line',
        speaker: 'becker',
        text: english(
          'Then the recordings themselves must become the grammar. Every pause, every correction of a child tells us how the language works.',
        ),
      },
      {
        kind: 'line',
        speaker: 'kumar',
        text: english(
          'A software company has offered to create an app that teaches the phrases. It promises to keep the recordings secure.',
        ),
      },
      {
        kind: 'line',
        speaker: 'becker',
        text: english(
          'Promises are cheap. Who owns the voices? Who decides which phrases are sacred and which are ordinary?',
        ),
      },
      {
        kind: 'narration',
        text: english(
          'They visit the community centre. An elder explains that some songs may be heard by everyone, while others belong only to particular families.',
        ),
      },
      {
        kind: 'line',
        speaker: 'kumar',
        text: english(
          'So an open app would be wrong for those songs. They need different levels of access, chosen by the community, not by a company.',
        ),
      },
      {
        kind: 'line',
        speaker: 'becker',
        text: english(
          'And a living language changes. If the app teaches only old phrases, children will speak like a museum, not like their grandparents.',
        ),
      },
      {
        kind: 'line',
        speaker: 'kumar',
        text: english(
          'The community could record new sentences each season: school, weather, football, jokes. A language survives when it can talk about today.',
        ),
      },
      {
        kind: 'narration',
        text: english(
          'The library agrees to host a weekly language circle. The elders decide who may record, and the software designers receive a list of rules instead of a free archive.',
        ),
      },
      {
        kind: 'line',
        speaker: 'becker',
        mood: 'happy',
        text: english(
          'A recording is not a rescue by itself. It is a tool that must be held by the people whose voice it carries.',
        ),
      },
      {
        kind: 'line',
        speaker: 'becker',
        text: english('What would you ask an elder before recording their language?'),
      },
      {
        kind: 'reply',
        to: 'becker',
        options: [
          english('Whether they want it recorded and who may listen to it.'),
          english('Whether they know any jokes about the weather.'),
          english('Whether there is money in the archive.'),
        ],
      },
      {
        kind: 'question',
        prompt: english('What do Kumar and Becker listen to?'),
        options: [
          english('Old recordings of an endangered language'),
          english('A radio play about a bakery'),
          english('A lecture about local buses'),
        ],
      },
      {
        kind: 'question',
        prompt: english('Why do the recordings matter so much?'),
        options: [
          english('No grammar book was ever written for the language.'),
          english('The speakers refuse to talk to anyone.'),
          english('The language has no sounds.'),
        ],
      },
      {
        kind: 'question',
        prompt: english('What concern does Becker raise about the app?'),
        options: [
          english('Who owns the voices and decides what is sacred?'),
          english('The app might be too expensive to print.'),
          english('Children do not like phones.'),
        ],
      },
      {
        kind: 'question',
        prompt: english('How should the community control the archive?'),
        options: [
          english('By choosing different levels of access for recordings.'),
          english('By deleting every song except one.'),
          english('By asking the company to decide.'),
        ],
      },
      {
        kind: 'question',
        prompt: english('Why does Kumar want new recordings each season?'),
        options: [
          english('A living language must be able to talk about today.'),
          english('Old recordings are always false.'),
          english('To make the archive heavier.'),
        ],
      },
    ],
  },
  {
    id: 'c1-english-archive-small-things',
    level: 'c1',
    scene: 'library',
    cast: ['oma', 'kim'],
    languages: ['en'],
    title: english('The Archive of Small Things'),
    beats: [
      {
        kind: 'narration',
        text: english(
          'The town museum is preparing an exhibition about ordinary life in the 1970s. The curator has asked Grandma and Kim to choose twelve objects from a storeroom full of boxes.',
        ),
      },
      {
        kind: 'line',
        speaker: 'oma',
        text: english(
          "These are not treasures in the usual sense. A bus ticket, a shopping list, a child's mended sock.",
        ),
      },
      { kind: 'line', speaker: 'kim', mood: 'curious', text: english('Why would anyone put a sock in a museum?') },
      {
        kind: 'line',
        speaker: 'oma',
        text: english(
          'Because it tells a story that the big paintings do not. It shows that somebody took the time to repair what they owned.',
        ),
      },
      {
        kind: 'line',
        speaker: 'kim',
        text: english('A gold cup might show power, but a mended sock shows daily life and scarcity.'),
      },
      {
        kind: 'narration',
        text: english(
          'Kim opens a box of kitchen objects. There is a hand-cranked egg beater, a dented thermos and a recipe book stained with butter.',
        ),
      },
      {
        kind: 'line',
        speaker: 'oma',
        mood: 'happy',
        text: english('That recipe book belonged to my mother. Every stain marks a Sunday dinner.'),
      },
      {
        kind: 'line',
        speaker: 'kim',
        text: english('Should we display the book open? Then visitors can see the handwriting and the marks.'),
      },
      {
        kind: 'line',
        speaker: 'oma',
        text: english(
          "Yes, but we must ask whose story we are telling. A single family's kitchen cannot represent everyone in the town.",
        ),
      },
      {
        kind: 'narration',
        text: english(
          'They invite families from different backgrounds to bring their own objects. Soon the table holds a Turkish tea glass, a Polish prayer book, a transistor radio and a football scarf.',
        ),
      },
      {
        kind: 'line',
        speaker: 'kim',
        text: english('Now the exhibition looks less like a museum and more like a conversation between neighbours.'),
      },
      { kind: 'line', speaker: 'oma', text: english('{name}, which ordinary object tells a story about your family?') },
      {
        kind: 'reply',
        to: 'oma',
        options: [
          english("My grandmother's old sewing tin."),
          english('A blank piece of paper that says nothing.'),
          english('A rock I found in a supermarket.'),
        ],
      },
      {
        kind: 'question',
        prompt: english('What exhibition are Grandma and Kim helping with?'),
        options: [
          english('An exhibition about ordinary life in the 1970s'),
          english('A painting exhibition from the Renaissance'),
          english('A car show'),
        ],
      },
      {
        kind: 'question',
        prompt: english('Why does Grandma value a mended sock?'),
        options: [
          english('It shows daily life and the care people took to repair things.'),
          english('It belonged to a famous general.'),
          english('It is made of pure gold.'),
        ],
      },
      {
        kind: 'question',
        prompt: english('What object makes Grandma remember her mother?'),
        options: [english('A stained recipe book'), english('A transistor radio'), english('A football scarf')],
      },
      {
        kind: 'question',
        prompt: english('What worry does Grandma express about the exhibition?'),
        options: [
          english("One family's kitchen cannot represent everyone."),
          english('The museum has too many visitors.'),
          english('The objects are too clean.'),
        ],
      },
      {
        kind: 'question',
        prompt: english('What happens when families bring their own objects?'),
        options: [
          english('The display becomes more diverse and connected.'),
          english('The curator cancels the show.'),
          english('All objects look exactly the same.'),
        ],
      },
    ],
  },
  {
    id: 'c1-english-seed-bank',
    level: 'c1',
    scene: 'farm',
    cast: ['fritz', 'simon'],
    languages: ['en'],
    title: english('The Open-Source Seed Bank'),
    beats: [
      {
        kind: 'narration',
        text: english(
          'On a hillside above the village, Fritz keeps rows of old wheat varieties that were almost forgotten. Simon is visiting to record their data for a public seed bank.',
        ),
      },
      {
        kind: 'line',
        speaker: 'fritz',
        text: english(
          'This tall rye survives dry summers. My grandfather saved the seed every autumn and never bought new grain from a factory.',
        ),
      },
      {
        kind: 'line',
        speaker: 'simon',
        text: english(
          'There are companies that now claim ownership of similar varieties. If a plant shares certain genetic traits, a patent can make it illegal to save your own seed.',
        ),
      },
      {
        kind: 'line',
        speaker: 'fritz',
        mood: 'curious',
        text: english('How can anyone own a plant that has grown here for a hundred years?'),
      },
      {
        kind: 'line',
        speaker: 'simon',
        text: english(
          'Legally, they often own a specific modification or trait, not every seed on earth. But the rules are complicated and courts decide them.',
        ),
      },
      {
        kind: 'line',
        speaker: 'fritz',
        text: english('Then we should make our knowledge public. Every variety, every note about soil and weather.'),
      },
      {
        kind: 'line',
        speaker: 'simon',
        text: english(
          'An open-source licence for seeds would declare that anyone may grow, share and breed them. But it would also prevent anyone from patenting them later.',
        ),
      },
      {
        kind: 'narration',
        text: english(
          'Together they measure spike length, bag seeds and write labels. Other farmers join and bring their own local varieties from the valley.',
        ),
      },
      {
        kind: 'line',
        speaker: 'fritz',
        mood: 'happy',
        text: english(
          'Look at this table. These seeds did not come from a laboratory. They came from grandmothers and bad harvests.',
        ),
      },
      {
        kind: 'line',
        speaker: 'simon',
        text: english(
          'The database will be stored in the town library and in a second copy on the island. A seed bank that exists in only one place is vulnerable.',
        ),
      },
      {
        kind: 'line',
        speaker: 'fritz',
        text: english(
          'And we must keep growing them, not only storing them in boxes. A seed that never sprouts is only dust with a promise.',
        ),
      },
      {
        kind: 'line',
        speaker: 'simon',
        text: english('{name}, why do you think farmers and communities should share seeds freely?'),
      },
      {
        kind: 'reply',
        to: 'simon',
        options: [
          english('Because diversity and food should not be locked away by one company.'),
          english('Because all seeds should be exactly the same.'),
          english('Because saved seeds cannot be planted again.'),
        ],
      },
      {
        kind: 'question',
        prompt: english('What does Fritz keep on the hillside?'),
        options: [
          english('Old wheat and rye varieties'),
          english('A collection of modern tractors'),
          english('Rows of apple trees only'),
        ],
      },
      {
        kind: 'question',
        prompt: english('What concern does Simon raise about companies?'),
        options: [
          english('They may patent varieties or traits and restrict seed saving.'),
          english('They want to give away all their money.'),
          english('They have banned farming in the valley.'),
        ],
      },
      {
        kind: 'question',
        prompt: english('What would an open-source seed licence allow?'),
        options: [
          english('Anyone may grow, share and breed the seeds.'),
          english('Only one company may sell the seeds.'),
          english('Nobody may plant the seeds again.'),
        ],
      },
      {
        kind: 'question',
        prompt: english('Why do they keep a second copy on the island?'),
        options: [
          english('A seed bank in one place alone is vulnerable.'),
          english('The island has more space for paperwork.'),
          english('Seeds only grow on islands.'),
        ],
      },
      {
        kind: 'question',
        prompt: english('What does Fritz say a seed needs to be?'),
        options: [
          english('Grown again, not only stored in boxes'),
          english('Kept in a sealed museum forever'),
          english('Sold to the highest bidder'),
        ],
      },
    ],
  },
  {
    id: 'c1-english-court-interpreter',
    level: 'c1',
    scene: 'office',
    cast: ['paul', 'sabine'],
    languages: ['en'],
    title: english('A Voice Between Two Languages'),
    beats: [
      {
        kind: 'narration',
        text: english(
          'Paul works as an interpreter at the town court. On Monday morning, Sabine asks him to help with a difficult statement from a witness who speaks only Kurdish.',
        ),
      },
      {
        kind: 'line',
        speaker: 'sabine',
        text: english(
          'The witness says that the driver "turned like a snake". She does not mean that he drove like an animal; she means he changed direction suddenly.',
        ),
      },
      {
        kind: 'line',
        speaker: 'paul',
        text: english(
          'If I translate the image word for word, the judge may think she is accusing him of lying. I must explain the idiom without adding my own view.',
        ),
      },
      { kind: 'line', speaker: 'sabine', text: english('That is the delicate part. You are a bridge, not a lawyer.') },
      {
        kind: 'line',
        speaker: 'paul',
        text: english(
          'Still, every bridge leans a little. The choice of a single word can change how believable someone seems.',
        ),
      },
      {
        kind: 'narration',
        text: english(
          'They agree on a system: Paul translates the witness sentence by sentence, and when an idiom appears, he explains it briefly before translating it.',
        ),
      },
      {
        kind: 'line',
        speaker: 'sabine',
        text: english('The court must also know when you are unsure. If a word has no exact equivalent, say so.'),
      },
      {
        kind: 'line',
        speaker: 'paul',
        text: english('I will mark it as "could also mean". Honesty about uncertainty is part of accuracy.'),
      },
      {
        kind: 'narration',
        text: english(
          'During the hearing, the witness describes a rainy evening, a cable car and a man with a yellow bag. Paul translates slowly, pausing where she pauses.',
        ),
      },
      {
        kind: 'line',
        speaker: 'sabine',
        text: english(
          'At the end, the judge thanks Paul and says the statement was clearer than many written reports.',
        ),
      },
      {
        kind: 'line',
        speaker: 'paul',
        mood: 'happy',
        text: english('The credit belongs to the witness. I only gave her words a room in another language.'),
      },
      {
        kind: 'line',
        speaker: 'sabine',
        text: english('{name}, what quality do you think an interpreter needs most?'),
      },
      {
        kind: 'reply',
        to: 'sabine',
        options: [
          english('The ability to listen closely and admit when something is uncertain.'),
          english('A very loud voice.'),
          english("The habit of changing people's stories to make them shorter."),
        ],
      },
      {
        kind: 'question',
        prompt: english("What is Paul's job?"),
        options: [
          english('He is a court interpreter.'),
          english('He is a lawyer for the driver.'),
          english('He is a police officer.'),
        ],
      },
      {
        kind: 'question',
        prompt: english('Why is the phrase "turned like a snake" difficult?'),
        options: [
          english('It is an idiom that must be explained, not translated literally.'),
          english('It is written in Latin.'),
          english('It describes a real snake in the car.'),
        ],
      },
      {
        kind: 'question',
        prompt: english('What does Sabine say Paul should avoid?'),
        options: [
          english('Becoming a lawyer instead of a bridge.'),
          english('Translating every sentence.'),
          english('Speaking to the judge.'),
        ],
      },
      {
        kind: 'question',
        prompt: english('How do they handle idioms in court?'),
        options: [
          english('Paul explains them briefly before translating.'),
          english('Paul ignores them completely.'),
          english('Sabine writes them on the wall.'),
        ],
      },
      {
        kind: 'question',
        prompt: english('What does Paul do when no exact word exists?'),
        options: [
          english('He marks it as "could also mean" and admits uncertainty.'),
          english('He invents a completely new word.'),
          english('He stops the hearing.'),
        ],
      },
    ],
  },
  {
    id: 'c2-english-final-edition',
    level: 'c2',
    scene: 'office',
    cast: ['sabine', 'simon'],
    languages: ['en'],
    title: english('The Last Print Run'),
    beats: [
      {
        kind: 'narration',
        text: english(
          'The morning edition of the city paper has become thinner every year. Today Sabine and Simon are preparing what the owner says will be the final print run before the paper moves online only.',
        ),
      },
      {
        kind: 'line',
        speaker: 'sabine',
        text: english(
          'Thirty-two pages, and two of them are advertisements for our own website. There is a kind of irony in that.',
        ),
      },
      {
        kind: 'line',
        speaker: 'simon',
        text: english(
          'The print run is small, but the archive matters. Online articles disappear when a server is switched off; paper in a library survives neglect.',
        ),
      },
      {
        kind: 'line',
        speaker: 'sabine',
        text: english(
          'Yet the paper also bankrupted us. Newsprint, delivery vans and union wages are not sentimental matters.',
        ),
      },
      {
        kind: 'narration',
        text: english(
          "Simon unfolds the last page. It is a plan of the city from 1985, drawn by the paper's former editor, with handwritten notes about every street.",
        ),
      },
      {
        kind: 'line',
        speaker: 'simon',
        text: english('We should publish this map at full size, even if it means cutting another story.'),
      },
      {
        kind: 'line',
        speaker: 'sabine',
        text: english(
          "Which story? The closure of the swimming pool? The mayor's new budget? Both affect people more than nostalgia.",
        ),
      },
      {
        kind: 'line',
        speaker: 'simon',
        text: english(
          'Then keep the stories, and put the map on the website as a download. Print is the last edition, not the last idea.',
        ),
      },
      {
        kind: 'narration',
        text: english(
          'They redesign the front page three times. At midnight, the printing press starts, and the smell of ink fills the hall.',
        ),
      },
      {
        kind: 'line',
        speaker: 'sabine',
        text: english(
          'I keep thinking about the readers who still call the office every Monday to report a broken street lamp.',
        ),
      },
      {
        kind: 'line',
        speaker: 'simon',
        text: english(
          'They will keep calling. A local paper is not only information; it is a promise that somebody is listening.',
        ),
      },
      {
        kind: 'line',
        speaker: 'sabine',
        mood: 'happy',
        text: english(
          'Then we must make the online paper feel like a place of listening too, not only a stream of clicks.',
        ),
      },
      {
        kind: 'line',
        speaker: 'simon',
        text: english('{name}, what would you miss most if your local newspaper disappeared?'),
      },
      {
        kind: 'reply',
        to: 'simon',
        options: [
          english('The small local reports nobody else writes.'),
          english('The crossword in the rain.'),
          english('Nothing; I cannot read.'),
        ],
      },
      {
        kind: 'question',
        prompt: english('What is happening at the newspaper?'),
        options: [
          english('The final print edition is being prepared.'),
          english('The building is moving to another street.'),
          english('The paper is being sold to a film studio.'),
        ],
      },
      {
        kind: 'question',
        prompt: english('Why does Simon think paper archives matter?'),
        options: [
          english('Online articles can disappear when servers are switched off.'),
          english('Paper is cheaper than computers.'),
          english('Nobody reads screens.'),
        ],
      },
      {
        kind: 'question',
        prompt: english('What does Sabine worry about the map idea?'),
        options: [
          english('Local stories such as the pool closure matter more than nostalgia.'),
          english('The map is illegal to publish.'),
          english('The map belongs to a museum.'),
        ],
      },
      {
        kind: 'question',
        prompt: english('What solution do they find for the map?'),
        options: [
          english('Put it on the website as a download while keeping the local stories in print.'),
          english('Print only the map and drop all news.'),
          english('Sell the map to the mayor.'),
        ],
      },
      {
        kind: 'question',
        prompt: english('What does Simon call a local paper?'),
        options: [
          english('A promise that somebody is listening.'),
          english('A machine without memory.'),
          english('A collection of advertisements only.'),
        ],
      },
    ],
  },
  {
    id: 'c2-english-climate-trial',
    level: 'c2',
    scene: 'town',
    cast: ['becker', 'jana'],
    languages: ['en'],
    title: english('The Climate Trial'),
    beats: [
      {
        kind: 'narration',
        text: english(
          'A group of young residents has brought a case against the regional government for approving a new motorway. They argue that the project will harm their health and future.',
        ),
      },
      {
        kind: 'line',
        speaker: 'jana',
        text: english(
          'The court must decide whether a future harm is a legal interest today. That is the heart of the case.',
        ),
      },
      {
        kind: 'line',
        speaker: 'becker',
        text: english(
          'Rights have always been claimed for an uncertain future. A pension, a school or a bridge is built for people not yet born.',
        ),
      },
      {
        kind: 'line',
        speaker: 'jana',
        text: english(
          'But the government says its climate targets are binding and will be met by other measures. The motorway is only one decision among many.',
        ),
      },
      {
        kind: 'line',
        speaker: 'becker',
        text: english(
          'Courts cannot run a country. Yet they can ask whether the data behind a decision was examined honestly.',
        ),
      },
      {
        kind: 'narration',
        text: english(
          "The lawyer for the young residents presents a graph of heatwaves and hospital admissions. The government's expert replies that the model contains uncertainties.",
        ),
      },
      {
        kind: 'line',
        speaker: 'jana',
        text: english(
          'Every model contains uncertainty. The question is which risks a public authority may ignore when it already knows the direction of travel.',
        ),
      },
      {
        kind: 'line',
        speaker: 'becker',
        text: english(
          'The state must protect life and health. If that duty has a future tense, the court has to read it as more than a slogan.',
        ),
      },
      {
        kind: 'narration',
        text: english(
          'After six weeks, the judges issue a careful ruling. They do not cancel the motorway immediately, but order a new assessment of its cumulative effects.',
        ),
      },
      {
        kind: 'line',
        speaker: 'jana',
        mood: 'happy',
        text: english('It is not a victory in the way people expected, but it creates a legal duty to look again.'),
      },
      {
        kind: 'line',
        speaker: 'becker',
        text: english(
          'And that is how law moves: not one dramatic sentence, but a small shift in what can no longer be ignored.',
        ),
      },
      {
        kind: 'line',
        speaker: 'jana',
        text: english('{name}, should courts be able to stop projects because of future climate harm?'),
      },
      {
        kind: 'reply',
        to: 'jana',
        options: [
          english('Yes, if the risk is serious and well supported by evidence.'),
          english('No, courts should only decide about parking tickets.'),
          english('Only if the judges grow their own vegetables.'),
        ],
      },
      {
        kind: 'question',
        prompt: english("What is the young residents' case about?"),
        options: [
          english('A new motorway and its harm to health and the future'),
          english('A missing stop sign in their street'),
          english('The price of train tickets'),
        ],
      },
      {
        kind: 'question',
        prompt: english('What is the central legal question according to Jana?'),
        options: [
          english('Whether future harm counts as a legal interest today'),
          english('Whether the court can build the motorway itself'),
          english('Whether young people may vote'),
        ],
      },
      {
        kind: 'question',
        prompt: english('What does the government argue?'),
        options: [
          english('Its climate targets will be met by other measures.'),
          english('Climate change does not exist.'),
          english('The motorway is already finished.'),
        ],
      },
      {
        kind: 'question',
        prompt: english('How does the court rule?'),
        options: [
          english('It orders a new assessment of cumulative effects.'),
          english('It cancels every road project at once.'),
          english('It fines the young residents.'),
        ],
      },
      {
        kind: 'question',
        prompt: english('How does Becker describe how law changes?'),
        options: [
          english('Through a small shift in what can no longer be ignored.'),
          english('Only through sudden revolutions.'),
          english('By judges ignoring evidence.'),
        ],
      },
    ],
  },
  {
    id: 'c2-english-wilderness-boundary',
    level: 'c2',
    scene: 'cliffs',
    cast: ['hans', 'oma'],
    languages: ['en'],
    title: english('Where the Wilderness Begins'),
    beats: [
      {
        kind: 'narration',
        text: english(
          'The coastal hills above the bay have been grazed by sheep for four centuries. Now an ecological trust wants to remove the fences and let the scrub return.',
        ),
      },
      {
        kind: 'line',
        speaker: 'hans',
        text: english(
          'They call it rewilding. To me it sounds like another word for leaving the work undone. A hill without sheep is not wild; it is abandoned.',
        ),
      },
      {
        kind: 'line',
        speaker: 'oma',
        text: english(
          'Yet the birds have grown fewer every spring since the marsh was drained. Perhaps the land remembers a wetter shape.',
        ),
      },
      {
        kind: 'line',
        speaker: 'hans',
        text: english(
          "My father knew every stone of this wall. If the scrub covers it, the wall disappears. Should we lose a thousand years to a botanist's map?",
        ),
      },
      {
        kind: 'line',
        speaker: 'oma',
        text: english(
          'A wall can be mapped and recorded. A species that is gone cannot be sketched back into the air.',
        ),
      },
      {
        kind: 'narration',
        text: english(
          'They walk along the ridge. Below them, sheep tracks cut thin paths through the grass. Ahead, a patch of willow has risen where the stream was dammed by beavers.',
        ),
      },
      { kind: 'line', speaker: 'hans', text: english('Beavers returned on their own. Nobody invited them.') },
      {
        kind: 'line',
        speaker: 'oma',
        text: english(
          'That is the strange thing about wilderness. It arrives without permission and asks us to share.',
        ),
      },
      {
        kind: 'line',
        speaker: 'hans',
        text: english('The farmers will lose pasture. Some families have lived off these hills for generations.'),
      },
      {
        kind: 'line',
        speaker: 'oma',
        text: english(
          'Then the plan should pay them for what they lose and let them manage the scrub with grazing where it helps.',
        ),
      },
      {
        kind: 'narration',
        text: english(
          'At the public hearing, Hans speaks for the farmers, and Grandma brings photographs of disappearing birds. The trust changes its plan: half the hills become a reserve, and sheep stay on the rest.',
        ),
      },
      {
        kind: 'line',
        speaker: 'hans',
        text: english(
          'So the wilderness will have a boundary. Perhaps every wilderness now needs one, if humans are inside the story too.',
        ),
      },
      {
        kind: 'line',
        speaker: 'oma',
        mood: 'happy',
        text: english('A boundary that can move is better than a wall that never listens.'),
      },
      {
        kind: 'line',
        speaker: 'hans',
        text: english('{name}, should people let the land return to wilderness or keep farming it?'),
      },
      {
        kind: 'reply',
        to: 'hans',
        options: [
          english('Share it: protect a wild part and keep farming where it belongs.'),
          english('Cover everything in concrete and forget the birds.'),
          english('Let only the sheep decide.'),
        ],
      },
      {
        kind: 'question',
        prompt: english('What does the ecological trust want to do?'),
        options: [
          english('Remove the fences and let the scrub return'),
          english('Build holiday homes on the hills'),
          english('Plant a new motorway through the valley'),
        ],
      },
      {
        kind: 'question',
        prompt: english('Why does Hans distrust rewilding?'),
        options: [
          english('He sees it as abandoning generational work and pasture.'),
          english('He thinks trees are dangerous.'),
          english('He wants the land to become a city.'),
        ],
      },
      {
        kind: 'question',
        prompt: english('What surprise do they find near the stream?'),
        options: [
          english('Willow scrub growing where beavers have dammed the water'),
          english('A new shopping centre'),
          english('A flock of sheep painted blue'),
        ],
      },
      {
        kind: 'question',
        prompt: english('How is the plan changed after the hearing?'),
        options: [
          english('Half the hills become a reserve and sheep remain on the rest.'),
          english('The whole area becomes a golf course.'),
          english('The trust cancels every plan and leaves.'),
        ],
      },
      {
        kind: 'question',
        prompt: english('What does Grandma say about boundaries?'),
        options: [
          english('A boundary that can move is better than a wall that never listens.'),
          english('Boundaries should be made of concrete.'),
          english('Wilderness should have no people at all.'),
        ],
      },
    ],
  },
  {
    id: 'c2-english-translating-silence',
    level: 'c2',
    scene: 'library',
    cast: ['kumar', 'mia'],
    languages: ['en'],
    title: english('Translating Silence'),
    beats: [
      {
        kind: 'narration',
        text: english(
          'The theatre workshop is rehearsing a play in three languages. Kumar and Mia are creating subtitles, but one long scene has almost no dialogue at all.',
        ),
      },
      {
        kind: 'line',
        speaker: 'kumar',
        text: english(
          'The actors say one sentence and then are silent for forty seconds. The machine subtitle shows "[silence]" and nothing more.',
        ),
      },
      {
        kind: 'line',
        speaker: 'mia',
        text: english(
          'Perhaps the point is that silence is not empty. One character is waiting for an answer; the other is deciding whether to lie.',
        ),
      },
      { kind: 'line', speaker: 'kumar', text: english('How do you translate a decision that happens only in a face?') },
      {
        kind: 'line',
        speaker: 'mia',
        text: english(
          'You cannot. But you can describe the pause in the programme notes so the audience knows what to watch for.',
        ),
      },
      {
        kind: 'line',
        speaker: 'kumar',
        text: english('Then the translator is no longer invisible. That makes some directors nervous.'),
      },
      {
        kind: 'line',
        speaker: 'mia',
        text: english(
          'Invisible translators create the illusion that a play exists identically in every language. It never does.',
        ),
      },
      {
        kind: 'narration',
        text: english(
          'They experiment with a short line on screen: "[She waits. He looks at the door.]" The audience can read it in two seconds, then return to the actors.',
        ),
      },
      {
        kind: 'line',
        speaker: 'kumar',
        text: english(
          'It works, but it adds an interpretation. What if the director wants the silence to stay completely open?',
        ),
      },
      {
        kind: 'line',
        speaker: 'mia',
        text: english('Then a single word might suffice: "[Pause.]" The audience brings its own meaning.'),
      },
      {
        kind: 'line',
        speaker: 'kumar',
        mood: 'happy',
        text: english(
          'Translation is not only choosing words. It is deciding how much guidance to give and how much space to leave.',
        ),
      },
      {
        kind: 'line',
        speaker: 'mia',
        text: english('When someone is silent, how do you understand what they mean?'),
      },
      {
        kind: 'reply',
        to: 'mia',
        options: [
          english('I watch their face and give them time.'),
          english('I always assume silence is an insult.'),
          english('I fill every pause with my own voice.'),
        ],
      },
      {
        kind: 'question',
        prompt: english('What are Kumar and Mia working on?'),
        options: [
          english('Subtitles for a multilingual play'),
          english('A new building for the theatre'),
          english('A radio advertisement for bread'),
        ],
      },
      {
        kind: 'question',
        prompt: english('Why is the long silent scene difficult?'),
        options: [
          english('The meaning happens in a face, not in words.'),
          english('The actors whisper too softly.'),
          english('It is written entirely in numbers.'),
        ],
      },
      {
        kind: 'question',
        prompt: english('What does Mia say about the translator being invisible?'),
        options: [
          english('It creates a false illusion of identical plays in every language.'),
          english('Invisible translators are always paid more.'),
          english('The audience should not know the play has an author.'),
        ],
      },
      {
        kind: 'question',
        prompt: english('What subtitle do they try for the pause?'),
        options: [
          english('"[She waits. He looks at the door.]"'),
          english('"[The play is over.]"'),
          english('"[Buy our sandwiches.]"'),
        ],
      },
      {
        kind: 'question',
        prompt: english('What does Kumar conclude translation means?'),
        options: [
          english('Deciding how much guidance and how much space to give.'),
          english('Replacing every pause with music.'),
          english('Translating only the funny parts.'),
        ],
      },
    ],
  },
  {
    id: 'a1-english-sunflower-race',
    level: 'a1',
    scene: 'home',
    cast: ['mia', 'tom'],
    languages: ['en'],
    title: english('The Sunflower Race'),
    beats: [
      {
        kind: 'narration',
        text: english('Mia and Tom put two flower pots on the kitchen windowsill. Each pot gets one sunflower seed.'),
      },
      {
        kind: 'line',
        speaker: 'mia',
        mood: 'happy',
        text: english('My sunflower will be the tallest flower in the street!'),
      },
      { kind: 'line', speaker: 'tom', text: english('We will see. I give my seed water every morning.') },
      {
        kind: 'narration',
        text: english("After five days, Tom's pot shows a tiny green shoot. Mia's pot is still brown and empty."),
      },
      { kind: 'line', speaker: 'mia', mood: 'sad', text: english("Oh no. Why isn't my seed growing?") },
      {
        kind: 'line',
        speaker: 'tom',
        text: english('Maybe the soil is too dry. Put your finger in the earth. Is it wet?'),
      },
      {
        kind: 'narration',
        text: english('Mia touches the soil. It is as dry as a biscuit. She forgot to water her pot!'),
      },
      { kind: 'line', speaker: 'mia', text: english('You are right. I will give it water every day now.') },
      {
        kind: 'narration',
        text: english(
          "Two weeks later, both sunflowers are tall. Mia's flower is a little shorter, but it has a bright yellow face.",
        ),
      },
      {
        kind: 'line',
        speaker: 'tom',
        mood: 'laughing',
        text: english('It is a tie! We can put both pots on the balcony and call it a flower garden.'),
      },
      { kind: 'line', speaker: 'mia', text: english('{name}, do you grow plants at home?') },
      {
        kind: 'reply',
        to: 'mia',
        options: [
          english('Yes, I grow herbs on my windowsill.'),
          english('No, I grow only paper clips.'),
          english('I water my shoes every day.'),
        ],
      },
      {
        kind: 'question',
        prompt: english('What do Mia and Tom plant?'),
        options: [english('Sunflower seeds'), english('Apple trees'), english('Potatoes')],
      },
      {
        kind: 'question',
        prompt: english("Why does Mia's seed not grow at first?"),
        options: [
          english('She forgets to water it.'),
          english('It is made of plastic.'),
          english('Tom takes it away.'),
        ],
      },
      {
        kind: 'question',
        prompt: english('How does Mia know the soil is dry?'),
        options: [
          english('It feels like a biscuit.'),
          english('The pot is on the balcony.'),
          english('The seed sings.'),
        ],
      },
      {
        kind: 'question',
        prompt: english('What happens two weeks later?'),
        options: [english('Both sunflowers are tall.'), english('Only Tom has a flower.'), english('The pots break.')],
      },
      {
        kind: 'question',
        prompt: english('What does Tom suggest at the end?'),
        options: [
          english('Putting both pots on the balcony as a flower garden'),
          english('Cutting both flowers down'),
          english('Selling the pots'),
        ],
      },
    ],
  },
  {
    id: 'a1-english-shopping-list',
    level: 'a1',
    scene: 'market',
    cast: ['oma', 'leo'],
    languages: ['en'],
    title: english('The Shopping List'),
    beats: [
      {
        kind: 'narration',
        text: english('Grandma gives Leo a shopping list for the market: bread, tomatoes, cheese, apples and a lemon.'),
      },
      { kind: 'line', speaker: 'oma', text: english('Leo, please do not forget the lemon. We need it for the soup.') },
      { kind: 'line', speaker: 'leo', text: english('One lemon. I will remember.') },
      {
        kind: 'narration',
        text: english('Leo buys bread, tomatoes, cheese and apples. Then he meets a friend and talks about football.'),
      },
      {
        kind: 'narration',
        text: english('At home, Grandma opens the bags and looks at the table. There are no lemons anywhere.'),
      },
      { kind: 'line', speaker: 'oma', mood: 'curious', text: english('Leo, where is the lemon?') },
      {
        kind: 'line',
        speaker: 'leo',
        mood: 'surprised',
        text: english('Oh! I forgot it. I talked to Tom and the lemon went out of my head.'),
      },
      {
        kind: 'line',
        speaker: 'oma',
        text: english('Do not worry. The baker on the corner sells lemons. We can go together.'),
      },
      {
        kind: 'narration',
        text: english(
          'At the baker, Leo buys two lemons. The baker laughs when Leo tells him about the football conversation.',
        ),
      },
      {
        kind: 'line',
        speaker: 'leo',
        mood: 'happy',
        text: english('Now we have one for the soup and one for a lemon cake!'),
      },
      { kind: 'line', speaker: 'oma', text: english('{name}, what do you always buy at the market?') },
      {
        kind: 'reply',
        to: 'oma',
        options: [
          english('I always buy fruit and fresh bread.'),
          english('I always buy three old shoes.'),
          english('I only buy invisible potatoes.'),
        ],
      },
      {
        kind: 'question',
        prompt: english("What is on Grandma's shopping list?"),
        options: [
          english('Bread, tomatoes, cheese, apples and a lemon'),
          english('Fish, rice and coffee'),
          english('Shoes, socks and a hat'),
        ],
      },
      {
        kind: 'question',
        prompt: english('What does Grandma need the lemon for?'),
        options: [english('For the soup'), english('For a birthday present'), english('For the baker')],
      },
      {
        kind: 'question',
        prompt: english('Why does Leo forget the lemon?'),
        options: [
          english('He talks about football with a friend.'),
          english('The market is closed.'),
          english('He falls asleep on a bench.'),
        ],
      },
      {
        kind: 'question',
        prompt: english('Where does Grandma buy lemons?'),
        options: [english('At the baker on the corner'), english('At the station'), english('In the library')],
      },
      {
        kind: 'question',
        prompt: english('What will they make with the second lemon?'),
        options: [english('A lemon cake'), english('A lemon hat'), english('A lemon bus')],
      },
    ],
  },
  {
    id: 'a2-english-bread-class',
    level: 'a2',
    scene: 'bakery',
    cast: ['ali', 'mia'],
    languages: ['en'],
    title: english('The Bread Class'),
    beats: [
      {
        kind: 'narration',
        text: english(
          'Ali invites Mia to a bread class in the bakery behind his shop. Six people stand around a wooden table with flour on their hands.',
        ),
      },
      {
        kind: 'line',
        speaker: 'ali',
        mood: 'happy',
        text: english('Welcome! Today we make flatbread. It is easy, but the dough needs time to rest.'),
      },
      { kind: 'line', speaker: 'mia', text: english('I thought bread was just flour, water, salt and yeast.') },
      {
        kind: 'line',
        speaker: 'ali',
        text: english('Those are the four things. But how you wait and how you fold the dough make the difference.'),
      },
      {
        kind: 'narration',
        text: english(
          'Ali shows them how to mix the flour and water. Then everyone covers the bowl with a cloth and waits twenty minutes.',
        ),
      },
      { kind: 'line', speaker: 'mia', mood: 'curious', text: english('Can we do something while we wait?') },
      { kind: 'line', speaker: 'ali', text: english('We can prepare the trays and talk about our favourite bread.') },
      {
        kind: 'narration',
        text: english(
          'When the cloth is lifted, the dough is twice as big as before. Mia touches it and laughs because it feels soft and alive.',
        ),
      },
      { kind: 'line', speaker: 'mia', text: english('It is like a small pillow!') },
      {
        kind: 'narration',
        text: english(
          'They roll the dough flat and put it into the hot oven. After ten minutes, the flatbread is golden and smells wonderful.',
        ),
      },
      {
        kind: 'line',
        speaker: 'ali',
        mood: 'happy',
        text: english('Now the best part: we eat together with olive oil and tomatoes.'),
      },
      { kind: 'line', speaker: 'mia', text: english('I will bake flatbread for my family on Sunday!') },
      { kind: 'line', speaker: 'ali', text: english('{name}, have you ever baked bread yourself?') },
      {
        kind: 'reply',
        to: 'ali',
        options: [
          english('Yes, I once baked a simple loaf with my friends.'),
          english('No, I think bread grows on trees.'),
          english('I tried once, but I baked a bicycle.'),
        ],
      },
      {
        kind: 'question',
        prompt: english('Where does the bread class take place?'),
        options: [english("In a bakery behind Ali's shop"), english('In the library'), english('At the station')],
      },
      {
        kind: 'question',
        prompt: english('What do they need to make flatbread?'),
        options: [
          english('Flour, water, salt and yeast'),
          english('Rice, milk and sugar'),
          english('Fish, cheese and lemons'),
        ],
      },
      {
        kind: 'question',
        prompt: english('What happens to the dough while they wait?'),
        options: [
          english('It grows twice as big.'),
          english('It turns blue.'),
          english('It becomes hard like a stone.'),
        ],
      },
      {
        kind: 'question',
        prompt: english('How long is the flatbread in the oven?'),
        options: [english('About ten minutes'), english('Two hours'), english('One day')],
      },
      {
        kind: 'question',
        prompt: english('What does Mia want to do on Sunday?'),
        options: [english('Bake flatbread for her family'), english('Open her own bakery'), english('Sell the oven')],
      },
    ],
  },
  {
    id: 'a2-english-cable-car-camera',
    level: 'a2',
    scene: 'alps',
    cast: ['leo', 'jana'],
    languages: ['en'],
    title: english('The Camera in the Cable Car'),
    beats: [
      {
        kind: 'narration',
        text: english(
          'Leo and Jana ride a cable car up the mountain. The valley below looks very small, and the trees are covered in fresh snow.',
        ),
      },
      {
        kind: 'line',
        speaker: 'jana',
        mood: 'happy',
        text: english('Look at the lake! It is almost purple in the winter light.'),
      },
      { kind: 'line', speaker: 'leo', text: english('Wait, someone left a camera on the seat.') },
      { kind: 'narration', text: english('The camera is small and red. On the strap is a name tag: "Anna M."') },
      { kind: 'line', speaker: 'jana', text: english('Maybe Anna is in the next cabin or at the mountain station.') },
      {
        kind: 'narration',
        text: english(
          'At the top station, they ask the ticket office. A woman says that a school group came up earlier, and one teacher is called Anna.',
        ),
      },
      { kind: 'line', speaker: 'leo', text: english('Where is the school group now?') },
      {
        kind: 'narration',
        text: english(
          'The woman points to the panorama restaurant. Leo and Jana walk through the snow and find a teacher in a red scarf.',
        ),
      },
      { kind: 'line', speaker: 'jana', text: english('Excuse me, are you Anna? This camera was in our cable car.') },
      {
        kind: 'narration',
        text: english(
          'Anna opens her bag and sighs with relief. "Yes! It has all the photos from our class trip. Thank you so much!"',
        ),
      },
      {
        kind: 'line',
        speaker: 'leo',
        mood: 'happy',
        text: english('We are glad we found you. The photos looked lovely.'),
      },
      {
        kind: 'line',
        speaker: 'jana',
        text: english('{name}, what do you do when you find something that belongs to someone else?'),
      },
      {
        kind: 'reply',
        to: 'jana',
        options: [
          english('I try to find the owner or give it to the office.'),
          english('I keep it and never say a word.'),
          english('I throw it into the snow.'),
        ],
      },
      {
        kind: 'question',
        prompt: english('Where are Leo and Jana?'),
        options: [
          english('In a cable car in the mountains'),
          english('On a ferry in the harbour'),
          english('In a library'),
        ],
      },
      {
        kind: 'question',
        prompt: english('What do they find on the seat?'),
        options: [english('A small red camera'), english('A blue backpack'), english('A lost glove')],
      },
      {
        kind: 'question',
        prompt: english('Whose name is on the camera strap?'),
        options: [english('Anna M.'), english('Mia T.'), english('Sabine K.')],
      },
      {
        kind: 'question',
        prompt: english('Where is the school group?'),
        options: [english('In the panorama restaurant'), english('At the ticket office'), english('In the valley')],
      },
      {
        kind: 'question',
        prompt: english('Why is Anna so relieved?'),
        options: [
          english('The camera has all the photos from the class trip.'),
          english('The camera is very expensive.'),
          english('She thought Leo took her bag.'),
        ],
      },
    ],
  },
  {
    id: 'b1-english-choir',
    level: 'b1',
    scene: 'town',
    cast: ['oma', 'kim', 'becker'],
    languages: ['en'],
    title: english('The Choir Without a Conductor'),
    beats: [
      {
        kind: 'narration',
        text: english(
          'Every Thursday, twelve people meet in the community hall to sing in the town choir. Today their conductor, Mrs Lang, has sent a message that she is moving away.',
        ),
      },
      {
        kind: 'line',
        speaker: 'oma',
        text: english('Without a conductor, we cannot continue. We have a concert in six weeks!'),
      },
      {
        kind: 'line',
        speaker: 'becker',
        text: english('Why not lead the songs ourselves? Each person here knows at least one song well.'),
      },
      { kind: 'line', speaker: 'kim', mood: 'curious', text: english('You mean one of us stands in front and waves?') },
      {
        kind: 'line',
        speaker: 'becker',
        text: english(
          'Not only waving. We can share the work: someone leads the warm-up, someone keeps the rhythm, someone listens carefully.',
        ),
      },
      {
        kind: 'narration',
        text: english(
          'At first it feels strange. Grandma begins with a breathing exercise, and Kim claps the beat for a folk song. The singing is uneven, but nobody gives up.',
        ),
      },
      {
        kind: 'line',
        speaker: 'kim',
        mood: 'happy',
        text: english('I have never listened so closely to the other voices before.'),
      },
      {
        kind: 'line',
        speaker: 'oma',
        text: english(
          'That is the point. A choir is not a machine with one button. It is a group of people breathing together.',
        ),
      },
      {
        kind: 'line',
        speaker: 'becker',
        text: english('We should also ask Mr Okafor from the music school to give us one lesson a week.'),
      },
      {
        kind: 'narration',
        text: english(
          'On the evening of the concert, the hall is full. The choir sings three songs, and the audience joins the last one.',
        ),
      },
      { kind: 'line', speaker: 'kim', mood: 'happy', text: english('We did it without a conductor!') },
      { kind: 'line', speaker: 'oma', text: english('We had twelve conductors, one for each ear and heart.') },
      { kind: 'line', speaker: 'becker', text: english('{name}, have you ever sung in a group?') },
      {
        kind: 'reply',
        to: 'becker',
        options: [
          english('Yes, I sang in a school choir for a while.'),
          english('No, I only sing to my soup.'),
          english('I sing one note, but it lasts all year.'),
        ],
      },
      {
        kind: 'question',
        prompt: english('What problem does the choir have?'),
        options: [
          english('Their conductor is moving away.'),
          english('They have no songs to sing.'),
          english('The hall is closed forever.'),
        ],
      },
      {
        kind: 'question',
        prompt: english('What does Becker suggest?'),
        options: [
          english('The members share the leading and listening.'),
          english('They cancel the choir immediately.'),
          english('They hire an orchestra instead.'),
        ],
      },
      {
        kind: 'question',
        prompt: english('What does Kim notice while singing?'),
        options: [
          english('She listens much more closely to the other voices.'),
          english('Her voice becomes a trumpet.'),
          english('The hall is too dark.'),
        ],
      },
      {
        kind: 'question',
        prompt: english('Who do they ask for weekly lessons?'),
        options: [english('Mr Okafor from the music school'), english('The mayor'), english("Mrs Lang's brother")],
      },
      {
        kind: 'question',
        prompt: english('What happens at the concert?'),
        options: [
          english('The audience joins the last song.'),
          english('Only three people come.'),
          english('The choir forgets every word.'),
        ],
      },
    ],
  },
  {
    id: 'b1-english-ferry-timetable',
    level: 'b1',
    scene: 'beach',
    cast: ['paul', 'hans'],
    languages: ['en'],
    title: english('The Ferry Timetable'),
    beats: [
      {
        kind: 'narration',
        text: english(
          'The ferry company has published a new timetable. In winter, the last boat from the island will leave at four instead of six in the afternoon.',
        ),
      },
      {
        kind: 'line',
        speaker: 'hans',
        text: english('That is impossible. People who work on the mainland cannot get home before five.'),
      },
      {
        kind: 'line',
        speaker: 'paul',
        text: english('The company says the route loses money in winter. They want to save fuel.'),
      },
      {
        kind: 'line',
        speaker: 'hans',
        text: english('The mainland is not a distant place. Students, nurses and teachers come home every evening.'),
      },
      {
        kind: 'narration',
        text: english(
          'Hans and Paul write a letter and collect signatures. Within three days, more than four hundred islanders have signed.',
        ),
      },
      {
        kind: 'line',
        speaker: 'paul',
        text: english(
          'The local newspaper wants to interview us. Let us bring the timetable and a list of jobs on the island.',
        ),
      },
      {
        kind: 'narration',
        text: english(
          "At the meeting with the ferry company, Paul shows a chart of passengers by hour. The four o'clock boat is almost empty; the six o'clock boat is always full.",
        ),
      },
      {
        kind: 'line',
        speaker: 'hans',
        text: english('You are cutting the busiest trip to save the quietest one. That makes no sense.'),
      },
      {
        kind: 'line',
        speaker: 'paul',
        text: english(
          'What if the ferry runs a smaller boat in the afternoon? Then you keep the service and use less fuel.',
        ),
      },
      {
        kind: 'narration',
        text: english(
          "The manager thinks for a long time. In the end, the company agrees to keep the six o'clock crossing with a smaller vessel.",
        ),
      },
      {
        kind: 'line',
        speaker: 'hans',
        mood: 'happy',
        text: english('Now I can visit my daughter after work without sleeping in the harbour.'),
      },
      { kind: 'line', speaker: 'paul', text: english('{name}, how do people travel to the island where you live?') },
      {
        kind: 'reply',
        to: 'paul',
        options: [
          english('Mostly by bus or train, sometimes by ferry.'),
          english('By catapult every morning.'),
          english('We do not travel; we grow roots.'),
        ],
      },
      {
        kind: 'question',
        prompt: english('What does the new winter timetable change?'),
        options: [
          english('The last ferry leaves at four instead of six.'),
          english('The ferry stops running completely.'),
          english('There will be two new ferries.'),
        ],
      },
      {
        kind: 'question',
        prompt: english('Why does the company want to change the timetable?'),
        options: [
          english('The route loses money in winter and they want to save fuel.'),
          english('The harbour is being rebuilt.'),
          english('Nobody lives on the island.'),
        ],
      },
      {
        kind: 'question',
        prompt: english('How do they protest?'),
        options: [
          english('They write a letter and collect over four hundred signatures.'),
          english('They block the harbour with fishing boats.'),
          english('They buy the ferry company.'),
        ],
      },
      {
        kind: 'question',
        prompt: english("What do Paul's passenger numbers show?"),
        options: [
          english("The four o'clock boat is empty; the six o'clock boat is full."),
          english('Nobody travels in the morning.'),
          english('Many people swim instead.'),
        ],
      },
      {
        kind: 'question',
        prompt: english('What compromise does the company accept?'),
        options: [
          english("Keeping the six o'clock crossing with a smaller boat"),
          english('Raising ticket prices by fifty euros'),
          english('Closing the island school'),
        ],
      },
    ],
  },
  {
    id: 'b2-english-night-market',
    level: 'b2',
    scene: 'market',
    cast: ['ali', 'sabine'],
    languages: ['en'],
    title: english('The Night Market'),
    beats: [
      {
        kind: 'narration',
        text: english(
          'Ali and Sabine are preparing a monthly night market in the empty square behind the station. Twenty food stalls, music and lights are planned.',
        ),
      },
      {
        kind: 'line',
        speaker: 'ali',
        mood: 'happy',
        text: english('This could bring people to the square on Friday evenings. My shop closes too early as it is.'),
      },
      {
        kind: 'line',
        speaker: 'sabine',
        text: english(
          'Residents in the nearby flats are worried about noise, smoke and rubbish. We need rules before we open.',
        ),
      },
      {
        kind: 'line',
        speaker: 'ali',
        text: english(
          'Fair rules. The stalls must stop cooking at eleven, and we can use electric grills instead of charcoal.',
        ),
      },
      {
        kind: 'line',
        speaker: 'sabine',
        text: english('And who pays for cleaning? The city usually bills the organiser.'),
      },
      {
        kind: 'line',
        speaker: 'ali',
        text: english(
          'Each stall pays a small fee into a cleaning fund. My neighbours and I can sweep the square together at midnight.',
        ),
      },
      {
        kind: 'narration',
        text: english(
          'On the first Friday, the square is full. There is Turkish bread, Vietnamese soup, German cake and a stall selling second-hand books.',
        ),
      },
      {
        kind: 'line',
        speaker: 'sabine',
        text: english(
          'Look, the nearby residents came too. The woman from the second floor is buying soup with her grandchildren.',
        ),
      },
      {
        kind: 'line',
        speaker: 'ali',
        text: english(
          'That is because she can talk to us. When people share a table outside, they complain less and laugh more.',
        ),
      },
      {
        kind: 'narration',
        text: english(
          'At half past eleven, the music stops and the lights are turned down. The last visitors leave quietly, and the stalls are packed away.',
        ),
      },
      {
        kind: 'line',
        speaker: 'sabine',
        mood: 'happy',
        text: english(
          'The square is clean, and nobody has called the police. I would call that a successful experiment.',
        ),
      },
      {
        kind: 'line',
        speaker: 'ali',
        text: english(
          'Next month we invite the youth theatre to perform at eight. Then the market is not only food, but also culture.',
        ),
      },
      { kind: 'line', speaker: 'sabine', text: english('{name}, what would you sell or serve at a night market?') },
      {
        kind: 'reply',
        to: 'sabine',
        options: [
          english('Homemade lemonade and simple sandwiches.'),
          english('Nothing; I would only sleep.'),
          english('Empty boxes at very high prices.'),
        ],
      },
      {
        kind: 'question',
        prompt: english('What do Ali and Sabine plan?'),
        options: [
          english('A monthly night market with food and music'),
          english('A new shopping centre'),
          english('A car race through the square'),
        ],
      },
      {
        kind: 'question',
        prompt: english('What worries nearby residents?'),
        options: [english('Noise, smoke and rubbish'), english('The price of bread'), english('Too many bicycles')],
      },
      {
        kind: 'question',
        prompt: english('What rules do they agree on?'),
        options: [
          english('Electric grills, cooking stops at eleven, and a cleaning fund.'),
          english('Charcoal grills all night.'),
          english('No residents allowed near the square.'),
        ],
      },
      {
        kind: 'question',
        prompt: english('Why do the nearby residents join the market?'),
        options: [
          english('They can talk to the organisers and share a table.'),
          english('They receive free holidays.'),
          english('They are forced to come.'),
        ],
      },
      {
        kind: 'question',
        prompt: english('What is planned for next month?'),
        options: [
          english('A performance by the youth theatre at eight.'),
          english('A second market in another city.'),
          english('Closing the market forever.'),
        ],
      },
    ],
  },
  {
    id: 'b2-english-digital-detox',
    level: 'b2',
    scene: 'office',
    cast: ['jana', 'simon'],
    languages: ['en'],
    title: english('The Digital Detox Weekend'),
    beats: [
      {
        kind: 'narration',
        text: english(
          'Jana and Simon sign up for a weekend without smartphones in a house in the countryside. At the entrance, every device is locked in a small box.',
        ),
      },
      { kind: 'line', speaker: 'jana', text: english('This feels like leaving my second brain at the door.') },
      {
        kind: 'line',
        speaker: 'simon',
        text: english('You still have a first brain. The workshop says it works quite well without notifications.'),
      },
      { kind: 'line', speaker: 'jana', mood: 'worried', text: english('What if my mother needs me?') },
      {
        kind: 'line',
        speaker: 'simon',
        text: english('The house has an emergency phone in the hall. People can leave a message there.'),
      },
      {
        kind: 'narration',
        text: english(
          'The first two hours are oddly quiet. Jana reaches for her pocket, finds nothing and laughs at herself.',
        ),
      },
      {
        kind: 'line',
        speaker: 'jana',
        text: english('I did not realise I check my phone after every single thought.'),
      },
      {
        kind: 'line',
        speaker: 'simon',
        text: english(
          'A study says people touch their phones hundreds of times a day. Most of the time they do not even remember why.',
        ),
      },
      {
        kind: 'narration',
        text: english(
          'In the afternoon, they walk through the forest and play cards with other guests. By evening, Jana notices that she is less restless.',
        ),
      },
      {
        kind: 'line',
        speaker: 'jana',
        mood: 'happy',
        text: english('I read forty pages of a book without checking anything. It felt like slow food for my eyes.'),
      },
      {
        kind: 'line',
        speaker: 'simon',
        text: english('Tomorrow the devices come back. The challenge is what we change afterwards.'),
      },
      {
        kind: 'narration',
        text: english(
          'On Sunday evening, they open their boxes. Jana sets her phone to silent at night. Simon deletes two apps that only waste time.',
        ),
      },
      { kind: 'line', speaker: 'jana', text: english('{name}, could you spend a weekend without your phone?') },
      {
        kind: 'reply',
        to: 'jana',
        options: [
          english('Yes, if I had good company and books.'),
          english('No, I need it for work and family.'),
          english('Maybe for one day, but not for two.'),
        ],
      },
      {
        kind: 'question',
        prompt: english('What is special about the weekend retreat?'),
        options: [
          english('Guests give up their phones until Sunday.'),
          english('Guests must work in the kitchen the whole time.'),
          english('There is no food and no water.'),
        ],
      },
      {
        kind: 'question',
        prompt: english('How can people be reached in an emergency?'),
        options: [
          english('Through a phone in the hall.'),
          english('By sending a letter.'),
          english('They cannot be reached at all.'),
        ],
      },
      {
        kind: 'question',
        prompt: english('What does Jana notice during the first hours?'),
        options: [
          english('She reaches for her phone automatically.'),
          english('She is very hungry.'),
          english('She wants to leave immediately.'),
        ],
      },
      {
        kind: 'question',
        prompt: english('What does Simon say researchers have found?'),
        options: [
          english('People touch their phones hundreds of times a day.'),
          english('Phones make people taller.'),
          english('Nobody owns a phone in the countryside.'),
        ],
      },
      {
        kind: 'question',
        prompt: english('What changes do they make afterwards?'),
        options: [
          english('Jana silences her phone at night; Simon deletes two apps.'),
          english('They throw their phones into the lake.'),
          english('They buy new phones immediately.'),
        ],
      },
    ],
  },
  {
    id: 'c1-english-second-opinion',
    level: 'c1',
    scene: 'office',
    cast: ['simon', 'sabine'],
    languages: ['en'],
    title: english('The Second Opinion'),
    beats: [
      {
        kind: 'narration',
        text: english(
          'The regional hospital has begun using an artificial intelligence system to help read chest X-rays. Simon is auditing the system; Sabine is responsible for patient communication.',
        ),
      },
      {
        kind: 'line',
        speaker: 'sabine',
        text: english('The software detected a shadow that two doctors had missed. That is exactly why we bought it.'),
      },
      {
        kind: 'line',
        speaker: 'simon',
        text: english(
          'And in the test data it missed more small tumours in women under forty than in older patients, because that group was rare in its training sample.',
        ),
      },
      { kind: 'line', speaker: 'sabine', text: english('So the average accuracy hides a dangerous gap.') },
      {
        kind: 'line',
        speaker: 'simon',
        text: english('Yes. A system can be correct on paper and unfair in practice.'),
      },
      {
        kind: 'narration',
        text: english(
          'They visit the radiology department. A young doctor says she trusts the machine as a second reader, but not as the final decision.',
        ),
      },
      {
        kind: 'line',
        speaker: 'sabine',
        text: english(
          'Patients should be told when an algorithm is involved. Some will feel safer; others will be anxious.',
        ),
      },
      {
        kind: 'line',
        speaker: 'simon',
        text: english(
          'Both reactions are legitimate. Consent means nothing if the patient does not know who is looking at their scan.',
        ),
      },
      {
        kind: 'line',
        speaker: 'sabine',
        text: english(
          'Then let us write a clear note: the software marks suspicious areas, and a doctor always decides.',
        ),
      },
      {
        kind: 'narration',
        text: english(
          'Simon adds a monitoring rule: every quarter, the results are checked separately for age, sex and background. If a gap grows, the hospital must pause the system.',
        ),
      },
      {
        kind: 'line',
        speaker: 'sabine',
        mood: 'happy',
        text: english('That turns the machine into a colleague with limits, not an oracle.'),
      },
      {
        kind: 'line',
        speaker: 'simon',
        text: english('And limits are not a weakness. They are what makes trust possible.'),
      },
      { kind: 'line', speaker: 'sabine', text: english('{name}, would you trust an AI to read your medical scan?') },
      {
        kind: 'reply',
        to: 'sabine',
        options: [
          english('Yes, as a second pair of eyes with a doctor making the decision.'),
          english('No, I only trust machines that can sing.'),
          english('Only if it is shaped like a toaster.'),
        ],
      },
      {
        kind: 'question',
        prompt: english('What does the AI system help with?'),
        options: [
          english('Reading chest X-rays'),
          english('Writing patient letters'),
          english('Cooking hospital meals'),
        ],
      },
      {
        kind: 'question',
        prompt: english('What weakness does Simon find?'),
        options: [
          english('It misses more small tumours in younger women.'),
          english('It cannot save any images.'),
          english('It only works at night.'),
        ],
      },
      {
        kind: 'question',
        prompt: english('How does the young doctor use the machine?'),
        options: [
          english('As a second reader, not the final decision.'),
          english('Instead of every doctor.'),
          english('Only for paperwork.'),
        ],
      },
      {
        kind: 'question',
        prompt: english('What do they decide patients should know?'),
        options: [
          english('When software is involved and that a doctor decides.'),
          english('Nothing; the software is a secret.'),
          english('The name of the software company.'),
        ],
      },
      {
        kind: 'question',
        prompt: english('What monitoring rule does Simon add?'),
        options: [
          english('Quarterly checks for age, sex and background gaps.'),
          english('A rule that only men are scanned.'),
          english('Deleting all results after a week.'),
        ],
      },
    ],
  },
  {
    id: 'c1-english-dying-trades',
    level: 'c1',
    scene: 'library',
    cast: ['oma', 'kim'],
    languages: ['en'],
    title: english('The Dictionary of Dying Trades'),
    beats: [
      {
        kind: 'narration',
        text: english(
          "In the town museum storeroom, Grandma and Kim are cataloguing tools from workshops that no longer exist: a cooper's adze, a saddler's needle, a miller's sieve.",
        ),
      },
      {
        kind: 'line',
        speaker: 'kim',
        text: english('Nobody under fifty knows what half of these things are called. Should we write a dictionary?'),
      },
      {
        kind: 'line',
        speaker: 'oma',
        text: english(
          'A dictionary of hands, perhaps. Each word belongs to a gesture that people repeated for forty years.',
        ),
      },
      {
        kind: 'line',
        speaker: 'kim',
        text: english(
          'There is one retired basket maker still living at the edge of town. Her family has used these words for two centuries.',
        ),
      },
      {
        kind: 'line',
        speaker: 'oma',
        text: english('Then let us visit her before the words are only printed on labels.'),
      },
      {
        kind: 'narration',
        text: english(
          'They find the basket maker sitting in a room full of willow. She shows them how to split a rod and names each part in the old dialect. Kim records her voice.',
        ),
      },
      {
        kind: 'line',
        speaker: 'oma',
        text: english('A book gives the spelling, but the recording keeps the music of the word.'),
      },
      {
        kind: 'line',
        speaker: 'kim',
        text: english('Some tools have no English equivalent. Should we invent one or keep the local word?'),
      },
      {
        kind: 'line',
        speaker: 'oma',
        text: english(
          'Keep the local word. A translation can explain it, but the original name is a piece of the place.',
        ),
      },
      {
        kind: 'narration',
        text: english(
          'By spring, the museum opens a small room where visitors can touch the tools and hear the names. School classes come to try weaving a simple basket.',
        ),
      },
      {
        kind: 'line',
        speaker: 'kim',
        mood: 'happy',
        text: english('The children learn the words faster than the adults. They treat them like spells.'),
      },
      {
        kind: 'line',
        speaker: 'oma',
        text: english('Perhaps they are. A word can wake a whole workshop in the mind.'),
      },
      {
        kind: 'line',
        speaker: 'kim',
        text: english('{name}, is there a word or phrase in your family that other people do not use?'),
      },
      {
        kind: 'reply',
        to: 'kim',
        options: [
          english('Yes, my grandparents had a special name for their garden.'),
          english('No, my family only speaks in numbers.'),
          english('We use a secret word for breakfast every Tuesday.'),
        ],
      },
      {
        kind: 'question',
        prompt: english('What are Grandma and Kim cataloguing?'),
        options: [
          english('Tools from vanished workshops'),
          english('Modern kitchen appliances'),
          english('Maps of the town'),
        ],
      },
      {
        kind: 'question',
        prompt: english('Why do they visit the basket maker?'),
        options: [
          english('To record old trade words and how she works.'),
          english('To buy a suitcase.'),
          english('To ask her to close the museum.'),
        ],
      },
      {
        kind: 'question',
        prompt: english('Why is her recorded voice important?'),
        options: [
          english('It keeps the sound and rhythm of the words.'),
          english('It makes the museum look bigger.'),
          english('It replaces the tools completely.'),
        ],
      },
      {
        kind: 'question',
        prompt: english('What does Grandma say about words without an English equivalent?'),
        options: [
          english('Keep the local word; its original name belongs to the place.'),
          english('Invent a new English word for every tool.'),
          english('Delete them from the dictionary.'),
        ],
      },
      {
        kind: 'question',
        prompt: english('What happens by spring?'),
        options: [
          english('The museum opens a room where visitors touch tools and hear names.'),
          english('The basket maker sells all her willows.'),
          english('The dictionary is banned from schools.'),
        ],
      },
    ],
  },
  {
    id: 'c2-english-invisible-economy',
    level: 'c2',
    scene: 'home',
    cast: ['sabine', 'kumar'],
    languages: ['en'],
    title: english('The Invisible Economy'),
    beats: [
      {
        kind: 'narration',
        text: english(
          'Sabine and Kumar are preparing a public lecture on the economy of care. On the table lie supermarket receipts, school timetables and a list of unpaid obligations.',
        ),
      },
      {
        kind: 'line',
        speaker: 'sabine',
        text: english(
          'Gross domestic product counts a paid nurse caring for a child. It does not count a grandmother doing the same work for free.',
        ),
      },
      {
        kind: 'line',
        speaker: 'kumar',
        text: english(
          'Yet if the grandmother stopped, a hospital bed or a childcare crisis would appear, and suddenly the state would count the cost.',
        ),
      },
      {
        kind: 'line',
        speaker: 'sabine',
        text: english('So the work is real. It becomes visible only when it collapses.'),
      },
      {
        kind: 'line',
        speaker: 'kumar',
        text: english(
          'The economist Diane Coyle calls this the value of things we do not price. Economists measure what is easy, not always what matters.',
        ),
      },
      {
        kind: 'narration',
        text: english(
          'They try a thought experiment. Imagine paying every person for cooking, cleaning, listening and looking after relatives. The number would be enormous.',
        ),
      },
      {
        kind: 'line',
        speaker: 'sabine',
        text: english('But if we put a price on it, does it become a market? Should love be taxed?'),
      },
      {
        kind: 'line',
        speaker: 'kumar',
        text: english(
          'No. Valuing something does not mean selling it. A public library is valuable without being a commodity.',
        ),
      },
      {
        kind: 'line',
        speaker: 'sabine',
        text: english(
          'Then perhaps we should count care in the national accounts as well as support it with time and money.',
        ),
      },
      {
        kind: 'narration',
        text: english(
          'At the lecture, a father in the audience says he works fewer hours since his daughter was born, and his colleagues treat it as a lack of ambition.',
        ),
      },
      {
        kind: 'line',
        speaker: 'kumar',
        text: english('That is the hidden penalty. Care is praised in speeches and punished in careers.'),
      },
      {
        kind: 'line',
        speaker: 'sabine',
        mood: 'happy',
        text: english(
          'The first step is to name it. What is not counted in the budget tends to disappear from policy.',
        ),
      },
      {
        kind: 'line',
        speaker: 'sabine',
        text: english('What kind of unpaid work do you think society depends on most?'),
      },
      {
        kind: 'reply',
        to: 'sabine',
        options: [
          english('Looking after children and elderly relatives.'),
          english('Watching advertisements.'),
          english('Collecting old receipts.'),
        ],
      },
      {
        kind: 'question',
        prompt: english('What is the lecture about?'),
        options: [
          english('The economic value of unpaid care work'),
          english('How to sell supermarket receipts'),
          english('Why grandmothers should be taxed'),
        ],
      },
      {
        kind: 'question',
        prompt: english('What does GDP fail to count according to Sabine?'),
        options: [english('Unpaid care done for free'), english('Medical treatments'), english('School lessons')],
      },
      {
        kind: 'question',
        prompt: english('What does Kumar mean by saying work becomes visible only when it collapses?'),
        options: [
          english('Care is noticed when it stops and creates a crisis.'),
          english('Workers fall down when they are tired.'),
          english('Buildings only count when they fall.'),
        ],
      },
      {
        kind: 'question',
        prompt: english('Why does Kumar reject pricing everything?'),
        options: [
          english('Valuing something is not the same as selling it.'),
          english('Prices are always illegal.'),
          english('Only goods matter.'),
        ],
      },
      {
        kind: 'question',
        prompt: english('What hidden penalty does the father describe?'),
        options: [
          english('Working fewer hours for family is seen as lacking ambition.'),
          english('He must pay a childcare tax.'),
          english('He is forbidden to attend the lecture.'),
        ],
      },
    ],
  },
  {
    id: 'c2-english-library-end-world',
    level: 'c2',
    scene: 'library',
    cast: ['oma', 'kumar'],
    languages: ['en'],
    title: english('A Library for the End of the World'),
    beats: [
      {
        kind: 'narration',
        text: english(
          'Above the town, inside an old stone storehouse, Grandma and Kumar are helping to build a "library of last copies": books, seeds and recordings that exist in only a few places on earth.',
        ),
      },
      {
        kind: 'line',
        speaker: 'oma',
        text: english('If a server fails or a species disappears, one copy is never enough.'),
      },
      {
        kind: 'line',
        speaker: 'kumar',
        text: english(
          'A library usually collects knowledge for readers. This one collects memory for a future that may not know what it needs.',
        ),
      },
      {
        kind: 'line',
        speaker: 'oma',
        text: english('Then how do we choose? Every shelf is a judgement about what deserves to survive.'),
      },
      {
        kind: 'line',
        speaker: 'kumar',
        text: english('We should not choose alone. Let the shelves remain open to things that seem useless today.'),
      },
      {
        kind: 'narration',
        text: english(
          "He holds a manual for repairing mechanical looms and a children's book in a language with fewer than fifty speakers.",
        ),
      },
      {
        kind: 'line',
        speaker: 'oma',
        text: english("A children's story may carry as much grammar as a dictionary. It lets a language laugh."),
      },
      {
        kind: 'line',
        speaker: 'kumar',
        text: english('And a repair manual resists the idea that broken things should simply be replaced.'),
      },
      {
        kind: 'narration',
        text: english(
          'They design the catalogue so that seeds, books and software are described in plain words, not only in technical codes that may become unreadable.',
        ),
      },
      {
        kind: 'line',
        speaker: 'oma',
        text: english(
          'Paper and ink are not eternal either. The work is not to freeze the world, but to keep handing it on.',
        ),
      },
      {
        kind: 'line',
        speaker: 'kumar',
        mood: 'happy',
        text: english('Every generation must read the catalogue again and decide what to copy next.'),
      },
      {
        kind: 'line',
        speaker: 'oma',
        text: english('So this library is less an ark than a letter addressed to people we will never meet.'),
      },
      {
        kind: 'line',
        speaker: 'oma',
        text: english('If you could save one book, one seed or one song for the future, what would it be?'),
      },
      {
        kind: 'reply',
        to: 'oma',
        options: [
          english('A story my family tells, written down with all its mistakes.'),
          english('A single receipt from the supermarket.'),
          english('Nothing; the future should start from zero.'),
        ],
      },
      {
        kind: 'question',
        prompt: english('What is the "library of last copies"?'),
        options: [
          english('A place preserving rare books, seeds and recordings.'),
          english('A shop selling cheap copies of bestsellers.'),
          english('A museum of modern computers.'),
        ],
      },
      {
        kind: 'question',
        prompt: english('Why does Grandma say one copy is never enough?'),
        options: [
          english('A server can fail or a species can disappear.'),
          english('Readers always borrow books.'),
          english('One shelf looks lonely.'),
        ],
      },
      {
        kind: 'question',
        prompt: english('How do they deal with choosing what survives?'),
        options: [
          english('They leave shelves open to things that seem useless today.'),
          english('They only keep technical manuals.'),
          english('They let the government decide alone.'),
        ],
      },
      {
        kind: 'question',
        prompt: english("Why does Kumar value the children's story in a rare language?"),
        options: [
          english('It carries grammar and lets a language laugh.'),
          english('It has many pictures of machines.'),
          english('It can be sold for a high price.'),
        ],
      },
      {
        kind: 'question',
        prompt: english('What does Grandma call the library at the end?'),
        options: [
          english('A letter to people we will never meet.'),
          english('An ark that sinks.'),
          english('A warehouse of dead things.'),
        ],
      },
    ],
  },

  // Genre and format variety wave: fable, mystery, adventure, expository, historical and
  // speculative stories with different beat shapes, question counts and reply placement.
  {
    id: 'a1-english-clever-crow',
    level: 'a1',
    scene: 'forest',
    cast: ['crow', 'fox'],
    languages: ['en'],
    title: english('The Clever Crow'),
    beats: [
      {
        kind: 'narration',
        text: english(
          'It is a hot summer day in the forest. A black crow flies from tree to tree. He is very thirsty.',
        ),
      },
      {
        kind: 'narration',
        text: english(
          'He finds a tall glass jug under an oak tree. There is a little water at the bottom, but his beak cannot reach it.',
        ),
      },
      { kind: 'line', speaker: 'fox', text: english('Good morning, Crow! Can I help you? I am very clever.') },
      { kind: 'line', speaker: 'crow', text: english('Thank you, Fox, but this is my problem. I need a plan.') },
      {
        kind: 'narration',
        text: english('Fox walks away. Crow looks around. He sees many small grey stones on the path.'),
      },
      {
        kind: 'narration',
        text: english('Crow picks up one stone with his beak and drops it into the jug. Plop!'),
      },
      {
        kind: 'narration',
        text: english('Then he carries a second stone, and a third. The water comes up a little every time.'),
      },
      { kind: 'line', speaker: 'fox', text: english('What are you doing? That will take all day!') },
      { kind: 'line', speaker: 'crow', text: english('Maybe. But I am not giving up.') },
      {
        kind: 'narration',
        text: english(
          'After an hour, the jug is full of stones and the water is near the top. Crow drinks slowly and feels happy.',
        ),
      },
      { kind: 'line', speaker: 'fox', text: english('You are not only patient, Crow. You are really clever.') },
      {
        kind: 'question',
        prompt: english('Why is the crow thirsty?'),
        options: [
          english('The day is very hot.'),
          english('He ate too many stones.'),
          english('He is afraid of the fox.'),
        ],
      },
      {
        kind: 'question',
        prompt: english('What does the crow put into the jug?'),
        options: [english('Small stones'), english('Leaves and flowers'), english('Cold milk')],
      },
      {
        kind: 'question',
        prompt: english('How does the crow feel at the end?'),
        options: [
          english('Happy and no longer thirsty'),
          english('Angry with the fox'),
          english('Still thirsty and tired'),
        ],
      },
      {
        kind: 'question',
        prompt: english('What can we learn from the crow?'),
        options: [
          english('Patience and small steps can solve a problem.'),
          english('It is better to wait for a fox.'),
          english('Never drink water from a jug.'),
        ],
      },
    ],
  },
  {
    id: 'a2-english-clock-in-the-attic',
    level: 'a2',
    scene: 'attic',
    cast: ['mia', 'leo', 'oma'],
    languages: ['en'],
    title: english('The Clock in the Attic'),
    beats: [
      {
        kind: 'narration',
        text: english('On Saturday morning, Mia and Leo help Grandma clean the attic above her old house.'),
      },
      {
        kind: 'narration',
        text: english(
          'Behind a box of winter coats, Leo finds a small wooden clock. Its hands stand still at half past four.',
        ),
      },
      {
        kind: 'line',
        speaker: 'leo',
        text: english('This clock looks very old. Do you know where it came from, Grandma?'),
      },
      {
        kind: 'line',
        speaker: 'oma',
        text: english('It was on the wall of your great-grandfather’s shop. It stopped on the day he closed the shop.'),
      },
      {
        kind: 'narration',
        text: english('Mia turns the clock over. A small paper note is folded under the wooden back.'),
      },
      {
        kind: 'line',
        speaker: 'mia',
        text: english("Listen to this: 'If the clock is wound again, the shop bell will ring once more.'"),
      },
      {
        kind: 'narration',
        text: english(
          'Leo looks for a key, but there is no key in the box. Mia checks the pockets of an old coat and smiles.',
        ),
      },
      { kind: 'line', speaker: 'mia', text: english('Look! A brass key with a small bell on it.') },
      {
        kind: 'narration',
        text: english('She winds the clock carefully. The old hands move, and a soft bell rings through the attic.'),
      },
      {
        kind: 'line',
        speaker: 'oma',
        text: english('That sound takes me back fifty years. I used to hear it every morning before school.'),
      },
      { kind: 'line', speaker: 'leo', text: english('Why did your great-grandfather close the shop?') },
      {
        kind: 'line',
        speaker: 'oma',
        text: english(
          'The street changed. New shops opened, and fewer people walked past his door. But he never stopped repairing clocks for his neighbours.',
        ),
      },
      { kind: 'line', speaker: 'oma', text: english('Would you like to carry the clock downstairs with me?') },
      {
        kind: 'reply',
        to: 'oma',
        options: [
          english('Yes, let’s put it on the mantelpiece where everyone can see it.'),
          english('No, let’s leave it in the dark attic for another fifty years.'),
          english('Yes, but please sell it at the market this afternoon.'),
        ],
      },
      {
        kind: 'narration',
        text: english('They put the clock on the mantelpiece downstairs. At exactly half past four, it rings again.'),
      },
      {
        kind: 'question',
        prompt: english('Where do Mia and Leo find the clock?'),
        options: [
          english('Behind a box of winter coats in the attic.'),
          english('In the kitchen next to the fridge.'),
          english('Under the old tree outside.'),
        ],
      },
      {
        kind: 'question',
        prompt: english('What time do the hands of the clock show?'),
        options: [english('Half past four'), english('Five past three'), english('Ten to six')],
      },
      {
        kind: 'question',
        prompt: english('Why does Grandma know the sound of the clock so well?'),
        options: [
          english('She heard it every morning before school.'),
          english('She bought the clock last year.'),
          english('Leo told her about it.'),
        ],
      },
      {
        kind: 'question',
        prompt: english('Why did the clock not work at first?'),
        options: [
          english('Nobody had wound it with its key.'),
          english('It was broken into two pieces.'),
          english('The attic was too cold.'),
        ],
      },
    ],
  },
  {
    id: 'b1-english-signal-in-the-snow',
    level: 'b1',
    scene: 'alps',
    cast: ['leo', 'jana', 'simon'],
    languages: ['en'],
    title: english('The Signal in the Snow'),
    beats: [
      {
        kind: 'narration',
        text: english(
          'Every winter, Leo and his team check the weather station above the village. This year, Jana and Simon join him as volunteers.',
        ),
      },
      {
        kind: 'narration',
        text: english(
          'On the second night, a green light flashes on the radio in the kitchen. Three short beeps, then three long ones.',
        ),
      },
      {
        kind: 'line',
        speaker: 'simon',
        text: english('That is not our station code. Someone is sending a message from the north ridge.'),
      },
      {
        kind: 'line',
        speaker: 'jana',
        text: english('The old soldier hut there has been closed for twenty years. Nobody should be inside.'),
      },
      {
        kind: 'narration',
        text: english(
          'They put on warm coats and take torches. The snow is deep, and the wind erases their footprints behind them.',
        ),
      },
      {
        kind: 'narration',
        text: english(
          'Near the ridge, they find a small metal box fixed to a young pine tree. The box is connected to a solar panel.',
        ),
      },
      {
        kind: 'line',
        speaker: 'leo',
        text: english('It looks like an automatic weather sensor. Perhaps a research team left it here last summer.'),
      },
      {
        kind: 'narration',
        text: english(
          "Jana opens the cover carefully. Inside, a tiny screen shows the temperature, the wind speed and a question: 'Are the birds back?'",
        ),
      },
      { kind: 'line', speaker: 'simon', text: english('What birds? There is no bird data on this screen.') },
      {
        kind: 'narration',
        text: english('They look up. Three dark shapes circle above the valley and land on the old radar antenna.'),
      },
      {
        kind: 'line',
        speaker: 'jana',
        text: english(
          "The sensor isn't a secret message. It's part of a project that watches how wildlife returns after the winter.",
        ),
      },
      {
        kind: 'line',
        speaker: 'leo',
        text: english("Then we should answer the question. Let's record a photo for the scientists."),
      },
      { kind: 'line', speaker: 'simon', text: english('Can you hold the torch while I clean the snow off the panel?') },
      {
        kind: 'reply',
        to: 'simon',
        options: [
          english('Of course, I’ll hold it steady.'),
          english('No, I think we should leave it until summer.'),
          english('I will throw the sensor into the snow.'),
        ],
      },
      {
        kind: 'narration',
        text: english('Soon the panel shines in the torchlight and the green light burns steadily again.'),
      },
      {
        kind: 'question',
        prompt: english('Why do Leo, Jana and Simon leave the station at night?'),
        options: [
          english('They see a strange radio signal.'),
          english('They want to go skiing in the dark.'),
          english('Their kitchen is too warm.'),
        ],
      },
      {
        kind: 'question',
        prompt: english('What does the metal box measure?'),
        options: [
          english('Temperature and wind speed.'),
          english('Music from the village.'),
          english('Traffic on the mountain road.'),
        ],
      },
      {
        kind: 'question',
        prompt: english('What are the three dark shapes in the sky?'),
        options: [
          english('Birds circling above the valley.'),
          english('Small airplanes from the city.'),
          english('Snow clouds.'),
        ],
      },
      {
        kind: 'question',
        prompt: english('Why does Simon ask for help with the panel?'),
        options: [
          english('Snow on the panel could stop the battery charging.'),
          english('He wants to build a new sensor.'),
          english('He cannot find his torch.'),
        ],
      },
      {
        kind: 'question',
        prompt: english('What is the purpose of the project?'),
        options: [
          english('To watch how wildlife returns after winter.'),
          english('To build a new ski lift.'),
          english('To warn villagers about bears.'),
        ],
      },
    ],
  },
  {
    id: 'b2-english-library-that-would-not-close',
    level: 'b2',
    scene: 'library',
    cast: ['selma', 'becker', 'robert'],
    languages: ['en'],
    title: english('The Library That Would Not Close'),
    beats: [
      {
        kind: 'narration',
        text: english(
          'In 2019, the town of Linden had a problem. Its small public library was old, and the council wanted to spend the money on a new car park instead.',
        ),
      },
      {
        kind: 'narration',
        text: english(
          'The building had only two rooms, a leaking roof and one computer. But 1,400 people borrowed books there every month.',
        ),
      },
      {
        kind: 'line',
        speaker: 'selma',
        text: english(
          'We asked residents what the library meant to them. Parents came because children could read after school; older people came because it was warm and someone always said hello.',
        ),
      },
      {
        kind: 'narration',
        text: english(
          'Selma, a teacher, collected 1,800 signatures in two weeks. Robert, a retired carpenter, repaired the chairs and shelves for free.',
        ),
      },
      {
        kind: 'line',
        speaker: 'robert',
        text: english(
          'The council said the building was too expensive to keep. We replied with numbers: a repair cost 60,000 euros; a new building would cost five times as much.',
        ),
      },
      {
        kind: 'line',
        speaker: 'becker',
        text: english(
          'A library is not only a store of books. It is one of the few indoor places where anyone can stay without spending money.',
        ),
      },
      {
        kind: 'narration',
        text: english(
          'The council agreed to a six-month trial: volunteers would run the library two afternoons a week, while the town paid for heating and electricity.',
        ),
      },
      {
        kind: 'narration',
        text: english(
          'At first, some neighbours doubted the plan. They asked what would happen if volunteers became ill or moved away.',
        ),
      },
      {
        kind: 'line',
        speaker: 'selma',
        text: english(
          'We wrote a clear plan and trained twelve people. When one volunteer was away, another took the desk. The schedule became a shared calendar.',
        ),
      },
      {
        kind: 'narration',
        text: english(
          'By the end of the year, visits had risen by nearly a third. The library started a monthly repair café, a homework club and a shelf of books in three languages.',
        ),
      },
      {
        kind: 'line',
        speaker: 'becker',
        text: english(
          'The experiment changed the argument. People stopped asking whether the library was profitable and began asking what it made possible.',
        ),
      },
      {
        kind: 'narration',
        text: english(
          'Today, the roof no longer leaks, and the council pays a part-time librarian. The volunteers still run the repair café and the reading club.',
        ),
      },
      {
        kind: 'question',
        prompt: english('What did the council initially want to spend the money on?'),
        options: [english('A new car park'), english('Books for schools'), english('A larger library building')],
      },
      {
        kind: 'question',
        prompt: english('How did Selma and Robert argue for keeping the library?'),
        options: [
          english('They collected signatures and showed repair costs.'),
          english('They asked the council to close it for a year.'),
          english('They bought a new computer themselves.'),
        ],
      },
      {
        kind: 'question',
        prompt: english('What did the six-month trial involve?'),
        options: [
          english('Volunteers ran it two afternoons a week.'),
          english('The library closed on every weekend.'),
          english('The council sold the old building.'),
        ],
      },
      {
        kind: 'question',
        prompt: english('Why did some neighbours doubt the volunteer plan?'),
        options: [
          english('They worried about reliability when volunteers were absent.'),
          english('They thought books were too expensive.'),
          english('They wanted a cinema instead.'),
        ],
      },
      {
        kind: 'question',
        prompt: english("What does Becker mean by asking what the library 'made possible'?"),
        options: [
          english('The library’s social value matters more than profit alone.'),
          english('The library should charge for entry.'),
          english('Every building needs a new roof.'),
        ],
      },
      {
        kind: 'question',
        prompt: english('Which statement best describes the outcome?'),
        options: [
          english('The library gained visitors and found a mixed funding model.'),
          english('The town turned the library into a car park.'),
          english('Volunteers stopped running all events.'),
        ],
      },
    ],
  },
  {
    id: 'c1-english-cartographers-daughter',
    level: 'c1',
    scene: 'cliffs',
    cast: ['oma', 'albert', 'hans'],
    languages: ['en'],
    title: english('The Cartographer’s Daughter'),
    beats: [
      {
        kind: 'narration',
        text: english(
          'The map lay open on the table in the old customs house: a line of ink following the coast from north to south, with three small islands drawn off a headland that no longer existed.',
        ),
      },
      {
        kind: 'narration',
        text: english(
          "Its title named my great-great-aunt, Clara: 'Survey of the North Coast, completed 1887'. For years, local historians had described her only as the daughter of a famous cartographer.",
        ),
      },
      {
        kind: 'line',
        speaker: 'albert',
        text: english(
          "Her father's maps are famous. Yet the careful notes in the margins of this one are in a different hand.",
        ),
      },
      {
        kind: 'line',
        speaker: 'oma',
        text: english(
          "That is because the hand is Clara's. My grandmother told me she walked the coast alone when her father was ill.",
        ),
      },
      {
        kind: 'narration',
        text: english(
          "Albert turned the sheet towards the window. Beneath a cluster of rocks, a small inscription read: 'Land moved in the winter storms. Positions taken again in April.'",
        ),
      },
      {
        kind: 'line',
        speaker: 'hans',
        text: english('If she corrected her father’s soundings, why was her name left out of the published chart?'),
      },
      {
        kind: 'line',
        speaker: 'oma',
        text: english(
          'Because a map was considered a public document, and a woman’s name on a survey was thought to invite doubt.',
        ),
      },
      {
        kind: 'narration',
        text: english(
          "They compared the 1887 manuscript with a printed chart from 1890. Two shoals were marked in Clara's hand and then omitted from the final engraving.",
        ),
      },
      {
        kind: 'line',
        speaker: 'albert',
        text: english(
          'Omitting them would save the cost of printing a new plate. It would also have put fishing boats at risk.',
        ),
      },
      {
        kind: 'narration',
        text: english(
          'In the margin of the archival folder, Hans found a letter from Clara to the harbour master, asking that the corrected positions be recorded before the herring season began.',
        ),
      },
      {
        kind: 'line',
        speaker: 'hans',
        text: english('The request was granted, but not under her name. The letter itself tells us who did the work.'),
      },
      {
        kind: 'line',
        speaker: 'oma',
        text: english('Then the map is not only a picture of the coast. It is a record of who was allowed to speak.'),
      },
      {
        kind: 'narration',
        text: english(
          'They decided to exhibit the manuscript beside the printed chart, with a short note about its author and the two missing shoals.',
        ),
      },
      {
        kind: 'line',
        speaker: 'albert',
        text: english("Would you hang the manuscript beside her father's portrait, or on its own?"),
      },
      {
        kind: 'reply',
        to: 'albert',
        options: [
          english('Beside it, with a note explaining which parts are hers.'),
          english('Under her father’s name only, as the old chart did.'),
          english('In a drawer, because the story is too uncertain.'),
        ],
      },
      {
        kind: 'question',
        prompt: english('Who drew the coast survey mentioned in the title?'),
        options: [
          english('Clara, with corrections in her own hand.'),
          english('Clara’s father alone.'),
          english('A team of railway engineers.'),
        ],
      },
      {
        kind: 'question',
        prompt: english('What did Clara note in April?'),
        options: [
          english('That winter storms had moved the land.'),
          english('That her father had returned from sea.'),
          english('That the harbour would close.'),
        ],
      },
      {
        kind: 'question',
        prompt: english('Why was Clara’s name left out of the published chart?'),
        options: [
          english('A woman’s name on a survey would have invited doubt.'),
          english('She asked for it to be removed.'),
          english('The printer lost the manuscript.'),
        ],
      },
      {
        kind: 'question',
        prompt: english('What happened to two shoals marked in the manuscript?'),
        options: [
          english('They were omitted from the printed chart.'),
          english('They were renamed after her father.'),
          english('They disappeared because the sea dried up.'),
        ],
      },
      {
        kind: 'question',
        prompt: english('What does Grandma mean by calling the map a record of who was allowed to speak?'),
        options: [
          english('Maps reflect the social conditions of their makers.'),
          english('Maps can only be drawn by sailors.'),
          english('The coast has never changed.'),
        ],
      },
      {
        kind: 'question',
        prompt: english('What would be the strongest reason to display the manuscript beside the printed chart?'),
        options: [
          english('It shows both the original work and what the final map changed.'),
          english('It proves that printed maps are always wrong.'),
          english('It makes the room look older.'),
        ],
      },
    ],
  },
  {
    id: 'c2-english-museum-of-forgetting',
    level: 'c2',
    scene: 'library',
    cast: ['simon', 'selma', 'jana'],
    languages: ['en'],
    title: english('The Museum of Forgetting'),
    beats: [
      {
        kind: 'narration',
        text: english(
          'The museum opened in a former railway warehouse with little publicity and a rule that visitors found unsettling: nothing brought inside would be returned.',
        ),
      },
      {
        kind: 'narration',
        text: english(
          "Its collection consisted of objects that had been deliberately abandoned — letters never sent, watches stopped at particular hours, a wedding ring, a child's drawing folded into an envelope addressed to no one.",
        ),
      },
      {
        kind: 'line',
        speaker: 'selma',
        text: english(
          'Most museums promise to preserve what we value. We wanted to explore what people choose to leave behind, and whether forgetting can be a kind of freedom.',
        ),
      },
      {
        kind: 'narration',
        text: english(
          'Selma, the curator, insisted that the exhibits should not be labelled as failures. Each item was displayed with a short note explaining why its owner had chosen to part with it.',
        ),
      },
      {
        kind: 'line',
        speaker: 'simon',
        text: english(
          'At first I thought the project was sentimental. Then I noticed that every object raised the same question: what remains of a life when a particular memory is removed?',
        ),
      },
      {
        kind: 'line',
        speaker: 'jana',
        text: english(
          'And who decides what counts as forgetting? A person may throw away a letter and still remember it every day.',
        ),
      },
      {
        kind: 'narration',
        text: english(
          'The philosopher Jana was invited to advise the museum, though she remained sceptical of its central claim.',
        ),
      },
      {
        kind: 'line',
        speaker: 'jana',
        text: english(
          'An object is not a memory. Destroying a photograph does not erase an experience; it only changes what reminders are available. The museum risks confusing the sign with the thing itself.',
        ),
      },
      {
        kind: 'line',
        speaker: 'selma',
        text: english(
          'Perhaps, but we do not claim to delete memories. We exhibit the act of choosing what to keep and what to let go.',
        ),
      },
      {
        kind: 'narration',
        text: english(
          'Visitors moved through the room with an unusual silence. One man stood for a long time before a pair of broken glasses; a woman wrote a letter and fed it into a machine that shredded it before her eyes.',
        ),
      },
      {
        kind: 'line',
        speaker: 'simon',
        text: english(
          'The machine is the only piece visitors can use. Some people find it therapeutic, while others walk away before pressing the button.',
        ),
      },
      {
        kind: 'line',
        speaker: 'jana',
        text: english(
          'That hesitation is the most honest part of the exhibition. It shows that letting go is rarely a single decision.',
        ),
      },
      {
        kind: 'narration',
        text: english(
          "Late that evening, Selma and Simon disagreed about the museum's final room. Selma wanted a wall of blank paper; Simon argued for a mirror.",
        ),
      },
      {
        kind: 'line',
        speaker: 'simon',
        text: english(
          'Blank paper suggests that anything can be written again, but it hides the person who chose what to lose. A mirror at least shows that forgetting is never only about the past; it also changes the one who remembers.',
        ),
      },
      {
        kind: 'line',
        speaker: 'jana',
        text: english(
          '{name}, if you could remove one memory and keep the lesson it taught, would that be a gift or a loss?',
        ),
      },
      {
        kind: 'reply',
        to: 'jana',
        options: [
          english('A loss, because the lesson would no longer feel like mine.'),
          english('A gift, because painful details only slow us down.'),
          english('Neither, because memories can be stored in objects.'),
        ],
      },
      {
        kind: 'narration',
        text: english(
          "The museum never resolved the argument. Visitors leaving through the warehouse door were given a small card bearing a single sentence: 'You are allowed to begin again, but you are not allowed to pretend you did not choose.'",
        ),
      },
      {
        kind: 'question',
        prompt: english("What is unusual about the museum's rule for objects brought inside?"),
        options: [
          english('They are never returned to their owners.'),
          english('They are sold at the end of the day.'),
          english('They must be older than one hundred years.'),
        ],
      },
      {
        kind: 'question',
        prompt: english('Why does Selma say the exhibits are not labelled as failures?'),
        options: [
          english('They represent deliberate choices about what to leave behind.'),
          english('They were all made by famous artists.'),
          english('They have not been examined yet.'),
        ],
      },
      {
        kind: 'question',
        prompt: english("What is Jana's main objection to the museum?"),
        options: [
          english('An object is only a reminder, not the memory itself.'),
          english('The museum charges too much for entry.'),
          english('Objects should never be displayed in glass cases.'),
        ],
      },
      {
        kind: 'question',
        prompt: english('What does the hesitation before the shredding machine illustrate?'),
        options: [
          english('Letting go is rarely a simple or painless decision.'),
          english('Visitors do not understand how machines work.'),
          english('The museum needs better lighting.'),
        ],
      },
      {
        kind: 'question',
        prompt: english('Why does Simon prefer a mirror to a wall of blank paper?'),
        options: [
          english('A mirror acknowledges that forgetting transforms the person who remembers.'),
          english('A mirror is cheaper to install.'),
          english('Blank paper reminds visitors of their childhood.'),
        ],
      },
      {
        kind: 'question',
        prompt: english('What does the card at the exit suggest about starting again?'),
        options: [
          english('A new beginning still carries responsibility for one’s choices.'),
          english('People should forget everything without regret.'),
          english('Museums should not tell visitors what to feel.'),
        ],
      },
      {
        kind: 'question',
        prompt: english('Which question best captures the disagreement among Selma, Simon and Jana?'),
        options: [
          english('Whether forgetting is a tool for freedom or an illusion that hides its cost.'),
          english('Whether the warehouse should be turned into a railway station.'),
          english('Whether visitors should be allowed to take photographs indoors.'),
        ],
      },
    ],
  },
];
