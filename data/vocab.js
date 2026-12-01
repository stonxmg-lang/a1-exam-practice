/* Vocabulary, part 1 (Level 1 word list). Definitions and examples are original and simple. */
(function () {
  var S1 = 'Countries and nationalities', S2 = 'Everyday items', S3 = 'Family members';
  function C(country, capital, nat, the) {
    W(S1, country, 'noun', 'a country; its capital city is ' + capital, capital + ' is the capital of ' + (the ? 'the ' : '') + country + '.');
    W(S1, nat, 'adjective', 'from ' + (the ? 'the ' : '') + country, 'My friend is from ' + (the ? 'the ' : '') + country + '. He is ' + nat + '.');
  }
  C('Turkey', 'Ankara', 'Turkish'); C('England', 'London', 'English'); C('Germany', 'Berlin', 'German'); C('France', 'Paris', 'French');
  C('Italy', 'Rome', 'Italian'); C('Spain', 'Madrid', 'Spanish'); C('Portugal', 'Lisbon', 'Portuguese'); C('Greece', 'Athens', 'Greek');
  C('Russia', 'Moscow', 'Russian'); C('USA', 'Washington', 'American', true); C('Canada', 'Ottawa', 'Canadian'); C('Syria', 'Damascus', 'Syrian');
  C('Iran', 'Tehran', 'Iranian'); C('Iraq', 'Baghdad', 'Iraqi'); C('Egypt', 'Cairo', 'Egyptian'); C('Kazakhstan', 'Astana', 'Kazakh');
  C('Turkmenistan', 'Ashgabat', 'Turkmen'); C('Uzbekistan', 'Tashkent', 'Uzbek'); C('Kyrgyzstan', 'Bishkek', 'Kyrgyz'); C('Azerbaijan', 'Baku', 'Azerbaijani');
  C('China', 'Beijing', 'Chinese'); C('Japan', 'Tokyo', 'Japanese'); C('South Korea', 'Seoul', 'Korean'); C('India', 'New Delhi', 'Indian');
  C('Pakistan', 'Islamabad', 'Pakistani'); C('Thailand', 'Bangkok', 'Thai'); C('Vietnam', 'Hanoi', 'Vietnamese'); C('Indonesia', 'Jakarta', 'Indonesian');
  C('Philippines', 'Manila', 'Filipino', true);
  W(S1, 'country', 'noun', 'an area of land with its own government, like Egypt or Japan', 'Egypt is a big country.');
  W(S1, 'place', 'noun', 'a town, a building or an area where something is', 'Istanbul is a beautiful place.');

  W(S2, 'pen', 'noun', 'something you use to write with ink', 'I write my name with a blue pen.');
  W(S2, 'pencil', 'noun', 'something you write with that you can rub out', 'Use a pencil, not a pen, for this exercise.');
  W(S2, 'bag', 'noun', 'something you use to carry your books and things', 'My bag is very heavy today.');
  W(S2, 'phone', 'noun', 'something you use to call people', 'I call my mother on my phone every day.');
  W(S2, 'chair', 'noun', 'something you sit on', 'Please sit on the chair.');
  W(S2, 'desk', 'noun', 'a table you use for study or work', 'My books are on the desk.');
  W(S2, 'computer', 'noun', 'a machine you use to work, study or play games', 'She works on a computer all day.');
  W(S2, 'key', 'noun', 'something you use to open a door', 'I can\'t find my key.');
  W(S2, 'wallet', 'noun', 'a small case for money and cards', 'He has fifty lira in his wallet.');
  W(S2, 'watch', 'noun', 'something you wear on your hand to see the time', 'My watch says it is ten o\'clock.');
  W(S2, 'notebook', 'noun', 'a book with empty pages for writing', 'I write new words in my notebook.');
  W(S2, 'paper', 'noun', 'thin white sheets you write or print on', 'I need a piece of paper.');
  W(S2, 'ruler', 'noun', 'something you use to draw straight lines or measure', 'Use a ruler to draw a straight line.');
  W(S2, 'eraser', 'noun', 'something you use to remove pencil writing', 'Can I use your eraser?');
  W(S2, 'scissors', 'noun', 'something you use to cut paper', 'These scissors are very sharp.');
  W(S2, 'highlighter', 'noun', 'a bright pen you use to mark important words', 'I use a yellow highlighter in my book.');
  W(S2, 'stapler', 'noun', 'a tool that joins pages with small pieces of metal', 'Use the stapler to join these pages.');
  W(S2, 'printer', 'noun', 'a machine that prints documents on paper', 'The printer has no paper.');
  W(S2, 'calendar', 'noun', 'a list of the days and months of the year', 'There is a calendar on the wall.');
  W(S2, 'headphones', 'noun', 'you put these on your ears to listen to music', 'He listens to music with his headphones.');
  W(S2, 'charger', 'noun', 'something you use to put power into your phone', 'My phone is dead. Where is my charger?');
  W(S2, 'sunglasses', 'noun', 'dark glasses you wear when it is sunny', 'She wears sunglasses at the beach.');
  W(S2, 'bottle', 'noun', 'a container for water or other drinks', 'I have a bottle of water in my bag.');
  W(S2, 'umbrella', 'noun', 'something you open to stay dry in the rain', 'Take an umbrella. It is raining.');
  W(S2, 'tissues', 'noun', 'soft paper you use to clean your nose', 'I need some tissues. I have a cold.');
  W(S2, 'ID card', 'noun', 'a card with your name and photo', 'Show your ID card at the door.');
  W(S2, 'coin', 'noun', 'a small round piece of metal money', 'I have one coin in my pocket.');
  W(S2, 'snack', 'noun', 'a small amount of food between meals', 'I eat a snack at four o\'clock.');
  W(S2, 'laptop', 'noun', 'a small computer you can carry', 'He opens his laptop on the train.');

  W(S3, 'mother', 'noun', 'your female parent', 'My mother cooks very well.');
  W(S3, 'father', 'noun', 'your male parent', 'My father works in a bank.');
  W(S3, 'sister', 'noun', 'a girl with the same parents as you', 'My sister is two years older than me.');
  W(S3, 'brother', 'noun', 'a boy with the same parents as you', 'I play football with my brother.');
  W(S3, 'son', 'noun', 'a boy child of a mother and father', 'They have one son and two daughters.');
  W(S3, 'daughter', 'noun', 'a girl child of a mother and father', 'Their daughter is five years old.');
  W(S3, 'aunt', 'noun', 'the sister of your mother or father', 'My aunt lives in Ankara.');
  W(S3, 'uncle', 'noun', 'the brother of your mother or father', 'My uncle is a taxi driver.');
  W(S3, 'cousin', 'noun', 'the child of your aunt or uncle', 'I play with my cousin at the weekend.');
  W(S3, 'grandparents', 'noun', 'the parents of your mother or father', 'My grandparents live in a village.');
})();
