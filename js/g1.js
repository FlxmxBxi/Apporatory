/* Grade 1 Maths, Unit 1: Counting and place value.
   Five topics, 25 practice questions and 10 challenges. A challenge stays on
   the same topic: a twist, not a new idea. From the Grade 1 plan. */
(function () {
  'use strict';

  var TOPICS = [
    {
      id: 'count-to-120',
      title: 'Count to 120',
      line: 'Count on and back from any number, and count a set of objects.',
      tutorial: {
        lead: 'Counting tells you how many there are, and which number comes next.',
        steps: [
          { title: 'Count what you can see', text: 'Touch each object once and say the next number. Do not touch the same one twice, and do not skip any. The last number you say is how many there are.' },
          { title: 'Count on', text: 'Start at the number you already have. Say the next number, then the next, going up by one each time. From 14 you say 15, then 16, then 17.' },
          { title: 'Count back', text: 'Say the numbers going down by one each time. From 14 you say 13, then 12, then 11.' },
          { title: 'Keep the same step', text: 'Each step is only one number. If you jump from 10 to 12, you have skipped 11. You can count this way all the way to 120.' }
        ],
        idea: 'The next number is one more. The number just before is one less.',
        formula: 'Next number = this number + 1. The number before = this number − 1.',
        example: {
          prompt: 'There are five counters in a row. Find how many, then the numbers next to 14.',
          steps: [
            { title: 'Count the counters', text: 'Touch them in order: 1, 2, 3, 4, 5. The last number is 5, so there are 5 counters.' },
            { title: 'One more than 14', text: '14 + 1 = 15. The number after 14 is 15.' },
            { title: 'One less than 14', text: '14 − 1 = 13. The number before 14 is 13.' }
          ]
        },
        picture: { type: 'count', dots: 5, from: 12, to: 16, focus: 14, caption: 'Five counters, counted 1 to 5. On the number line, 14 is marked: one step on is 15, and one step back is 13.' }
      },
      practice: [
        {
          prompt: 'What number comes just after 7?',
          choices: [
            { id: 'a', text: '6' },
            { id: 'b', text: '8' },
            { id: 'c', text: '9' }
          ],
          answer: 'b',
          slips: {
            a: '6 comes just before 7. Counting on goes the other way.',
            c: '9 skips a number. The next number is only one more than 7.'
          }
        },
        {
          prompt: 'Count the counters. How many are there?',
          picture: { type: 'dots', n: 5, name: 'counter' },
          choices: [
            { id: 'a', text: '4' },
            { id: 'b', text: '5' },
            { id: 'c', text: '6' }
          ],
          answer: 'b',
          slips: {
            a: 'That misses one counter. Touch each one as you count.',
            c: 'That counts one extra. Stop when every counter has been touched once.'
          }
        },
        {
          prompt: 'What number comes just before 10?',
          choices: [
            { id: 'a', text: '8' },
            { id: 'b', text: '9' },
            { id: 'c', text: '11' }
          ],
          answer: 'b',
          slips: {
            a: '8 is two before 10. The number just before is only one less.',
            c: '11 comes after 10. Counting back goes to a smaller number.'
          }
        },
        {
          prompt: 'Start at 14 and count on one. Which number do you say?',
          choices: [
            { id: 'a', text: '13' },
            { id: 'b', text: '15' },
            { id: 'c', text: '16' }
          ],
          answer: 'b',
          slips: {
            a: '13 is counting back from 14. Counting on means one more.',
            c: '16 is two more than 14. Counting on one lands on 15.'
          }
        },
        {
          prompt: 'Which row counts on from 19?',
          choices: [
            { id: 'a', text: '19, 20, 21' },
            { id: 'b', text: '19, 18, 17' },
            { id: 'c', text: '19, 29, 39' }
          ],
          answer: 'a',
          slips: {
            b: 'That row counts back. Counting on goes 19, 20, 21.',
            c: 'That row jumps by tens. Counting on goes up by one each time.'
          }
        }
      ],
      challenge: [
        {
          prompt: 'Sam counts 8, 9, 10, 12. Which number did he skip?',
          choices: [
            { id: 'a', text: '9' },
            { id: 'b', text: '11' },
            { id: 'c', text: '13' }
          ],
          answer: 'b',
          slips: {
            a: '9 is already in Sam’s count. Look for the missing number between 10 and 12.',
            c: '13 would come after 12. The hole in the count is the number he never said.'
          }
        },
        {
          prompt: 'Lia counts back: 30, 29, 28. What does she say next?',
          choices: [
            { id: 'a', text: '27' },
            { id: 'b', text: '31' },
            { id: 'c', text: '38' }
          ],
          answer: 'a',
          slips: {
            b: '31 would be counting on from 30. Lia is counting back, so the numbers get smaller.',
            c: '38 is not the next step. Each step back is only one less.'
          }
        }
      ]
    },
    {
      id: 'read-and-write',
      title: 'Read and write numbers to 120',
      line: 'Match a numeral to its word.',
      tutorial: {
        lead: 'The same number can be written with digits or with a word. Reading it means knowing both.',
        steps: [
          { title: 'Read the digits', text: 'Look at the digits from left to right. 12 is one ten and two more. The word for that amount is twelve.' },
          { title: 'Numbers up to 9', text: 'One digit is one word. 8 is eight. It is not eighteen, and it is not eighty.' },
          { title: 'The teens', text: '11 to 19 have their own words. 11 is eleven, 12 is twelve, 13 is thirteen, 14 is fourteen, 15 is fifteen.' },
          { title: 'Whole tens', text: '20 is twenty, 30 is thirty, 40 is forty. Forty is 40. Fourteen is 14. They sound alike and they are different numbers.' },
          { title: 'A ten and some ones', text: 'Say the ten, then the ones. 21 is twenty-one. 21 is not twelve.' }
        ],
        idea: 'The digits and the word name the same number.',
        example: {
          prompt: 'Write the word fourteen in digits.',
          steps: [
            { title: 'Hear the word', text: 'Fourteen is a teen. It is four more than ten.' },
            { title: 'Write the digits', text: 'One ten and four ones is 14.' },
            { title: 'Check the lookalikes', text: '4 is four. 40 is forty. Only 14 is fourteen.' }
          ]
        },
        picture: {
          type: 'words',
          highlight: '14',
          caption: 'The same numbers in digits and in words. Fourteen is 14. Four is 4. Forty is 40.',
          pairs: [['8', 'eight'], ['14', 'fourteen'], ['40', 'forty'], ['21', 'twenty-one']]
        }
      },
      practice: [
        {
          prompt: 'Which digits show the word fourteen?',
          choices: [
            { id: 'a', text: '14' },
            { id: 'b', text: '40' },
            { id: 'c', text: '4' }
          ],
          answer: 'a',
          slips: {
            b: '40 is the word forty. Fourteen starts with four, and it is written 14.',
            c: '4 is the word four. Fourteen is a ten and four more.'
          }
        },
        {
          prompt: 'Which word matches the digits 8?',
          choices: [
            { id: 'a', text: 'eight' },
            { id: 'b', text: 'eighteen' },
            { id: 'c', text: 'eighty' }
          ],
          answer: 'a',
          slips: {
            b: 'Eighteen is 18. A single 8 is eight.',
            c: 'Eighty is 80. That has a zero. 8 is eight.'
          }
        },
        {
          prompt: 'Which word matches the digits 15?',
          choices: [
            { id: 'a', text: 'fifteen' },
            { id: 'b', text: 'fifty' },
            { id: 'c', text: 'five' }
          ],
          answer: 'a',
          slips: {
            b: 'Fifty is 50. Fifteen is one ten and five ones: 15.',
            c: 'Five is 5. Fifteen has a 1 and a 5.'
          }
        },
        {
          prompt: 'Which digits show the word twenty?',
          choices: [
            { id: 'a', text: '12' },
            { id: 'b', text: '20' },
            { id: 'c', text: '2' }
          ],
          answer: 'b',
          slips: {
            a: '12 is twelve. Twenty is two tens, written 20.',
            c: '2 is two. Twenty is 20.'
          }
        },
        {
          prompt: 'A card shows 11. Which word matches it?',
          choices: [
            { id: 'a', text: 'eleven' },
            { id: 'b', text: 'twelve' },
            { id: 'c', text: 'two' }
          ],
          answer: 'a',
          slips: {
            b: 'Twelve is 12. 11 is eleven.',
            c: 'Two is 2. 11 is one ten and one more: eleven.'
          }
        }
      ],
      challenge: [
        {
          prompt: 'The word is sixteen. Someone writes 61. Which digits really match sixteen?',
          choices: [
            { id: 'a', text: '61' },
            { id: 'b', text: '16' },
            { id: 'c', text: '6' }
          ],
          answer: 'b',
          slips: {
            a: '61 is sixty-one. Sixteen has the 1 first, because it is one ten and six ones.',
            c: '6 is six. Sixteen is 16.'
          }
        },
        {
          prompt: 'Which digits match the word forty?',
          choices: [
            { id: 'a', text: '14' },
            { id: 'b', text: '40' },
            { id: 'c', text: '44' }
          ],
          answer: 'b',
          slips: {
            a: '14 is fourteen. Forty and fourteen use the same sounds, but forty is 40.',
            c: '44 is forty-four. Forty on its own is 40.'
          }
        }
      ]
    },
    {
      id: 'tens-and-ones',
      title: 'Tens and ones',
      line: 'Say that 47 is 4 tens and 7 ones.',
      tutorial: {
        lead: 'A two-digit number is bundles of ten, plus the ones left over.',
        steps: [
          { title: 'Make a ten', text: 'Ten ones make one bundle of ten. That bundle is worth 10.' },
          { title: 'Read the first digit', text: 'The first digit tells how many bundles. In 47, the 4 means 4 tens, and 4 tens is 40.' },
          { title: 'Read the second digit', text: 'The second digit tells how many ones are not in a bundle. In 47, the 7 means 7 ones.' },
          { title: 'Put the number together', text: 'Multiply the tens by 10, then add the ones. 4 × 10 = 40, and 40 + 7 = 47.' }
        ],
        idea: '47 is 4 tens and 7 ones.',
        formula: 'Number = (tens × 10) + ones.',
        example: {
          prompt: 'What number is 4 tens and 3 ones?',
          steps: [
            { title: 'Value of the tens', text: '4 × 10 = 40.' },
            { title: 'Add the ones', text: '40 + 3 = 43.' },
            { title: 'Check the other way round', text: '34 would be 3 tens and 4 ones. 4 tens and 3 ones is 43.' }
          ]
        },
        picture: { type: 'tens', tens: 4, ones: 3, value: true, caption: '4 tens and 3 ones. 4 × 10 + 3 = 43.' }
      },
      practice: [
        {
          prompt: 'Which number is 4 tens and 3 ones?',
          picture: { type: 'tens', tens: 4, ones: 3 },
          choices: [
            { id: 'a', text: '34' },
            { id: 'b', text: '43' },
            { id: 'c', text: '403' }
          ],
          answer: 'b',
          slips: {
            a: '34 is 3 tens and 4 ones. Here the 4 is the tens and the 3 is the ones.',
            c: '403 would be hundreds. 4 tens and 3 ones is a two-digit number.'
          }
        },
        {
          prompt: 'Which number is 6 tens and 3 ones?',
          choices: [
            { id: 'a', text: '36' },
            { id: 'b', text: '63' },
            { id: 'c', text: '603' }
          ],
          answer: 'b',
          slips: {
            a: '36 puts the digits the wrong way round. 6 tens come first.',
            c: '603 is not 6 tens. 6 tens are 60, plus 3 ones, which is 63.'
          }
        },
        {
          prompt: 'In the number 25, how many tens are there?',
          choices: [
            { id: 'a', text: '2' },
            { id: 'b', text: '5' },
            { id: 'c', text: '25' }
          ],
          answer: 'a',
          slips: {
            b: '5 is the ones digit. The tens digit is the first one.',
            c: '25 is the whole number. It is made of 2 tens.'
          }
        },
        {
          prompt: 'In the number 25, how many ones are there?',
          choices: [
            { id: 'a', text: '2' },
            { id: 'b', text: '5' },
            { id: 'c', text: '0' }
          ],
          answer: 'b',
          slips: {
            a: '2 is the tens digit. The ones digit is the second one.',
            c: 'A zero in the ones place would make a number like 20. 25 ends in 5.'
          }
        },
        {
          prompt: 'Which number is 3 tens and 0 ones?',
          choices: [
            { id: 'a', text: '3' },
            { id: 'b', text: '30' },
            { id: 'c', text: '300' }
          ],
          answer: 'b',
          slips: {
            a: '3 is 3 ones and no tens. 3 tens are 30.',
            c: '300 is 3 hundreds. 3 tens are 30.'
          }
        }
      ],
      challenge: [
        {
          prompt: 'There are 5 bundles of ten and 2 loose cubes. How many cubes are there?',
          picture: { type: 'tens', tens: 5, ones: 2 },
          choices: [
            { id: 'a', text: '52' },
            { id: 'b', text: '25' },
            { id: 'c', text: '7' }
          ],
          answer: 'a',
          slips: {
            b: '25 would be 2 bundles and 5 loose cubes. Count the bundles as the tens.',
            c: '7 adds 5 and 2 as if every bundle were a single cube. Each bundle is 10.'
          }
        },
        {
          prompt: 'Which sentence matches the number 70?',
          choices: [
            { id: 'a', text: '7 tens and 0 ones' },
            { id: 'b', text: '0 tens and 7 ones' },
            { id: 'c', text: '7 tens and 7 ones' }
          ],
          answer: 'a',
          slips: {
            b: '0 tens and 7 ones is the number 7. In 70, the 7 is in the tens place.',
            c: '7 tens and 7 ones is 77. 70 has no ones left over.'
          }
        }
      ]
    },
    {
      id: 'compare-numbers',
      title: 'Compare numbers',
      line: 'Use “less than”, “greater than” and “equal to” for two-digit numbers.',
      tutorial: {
        lead: 'To see which two-digit number is bigger, compare one place at a time.',
        steps: [
          { title: 'Compare the tens first', text: 'The number with more tens is bigger. 85 has 8 tens. 58 has 5 tens. 8 is more than 5, so 85 is bigger than 58. You do not need to look at the ones.' },
          { title: 'If the tens match, compare the ones', text: '47 and 43 both have 4 tens. Then look at the ones: 7 is more than 3, so 47 is bigger than 43.' },
          { title: 'Same tens and same ones', text: 'If both places match, the numbers are equal. 40 and 40 are the same number.' },
          { title: 'Write the result', text: 'Less than uses the sign <. Greater than uses >. Equal to uses =. The point of < or > faces the smaller number, so 58 < 85 and 85 > 58.' }
        ],
        idea: '< means less than, > means greater than, and = means equal to.',
        example: {
          prompt: 'Compare 58 and 85.',
          steps: [
            { title: 'Tens', text: '58 has 5 tens. 85 has 8 tens. 5 is less than 8.' },
            { title: 'Stop', text: 'The tens already decide it. 58 is less than 85.' },
            { title: 'Write it', text: '58 < 85.' }
          ]
        },
        picture: { type: 'compare', a: 58, b: 85, caption: '58 and 85. The tens digits are 5 and 8. 5 is less than 8, so 58 < 85.' }
      },
      practice: [
        {
          prompt: 'Which number is bigger, 34 or 43?',
          choices: [
            { id: 'a', text: '34' },
            { id: 'b', text: '43' },
            { id: 'c', text: 'They are the same' }
          ],
          answer: 'b',
          slips: {
            a: '34 has only 3 tens. 43 has 4 tens, so 43 is bigger.',
            c: 'They use the same digits, but 3 tens is not the same as 4 tens.'
          }
        },
        {
          prompt: 'Compare 58 and 85. Which sentence is true?',
          choices: [
            { id: 'a', text: '58 is less than 85' },
            { id: 'b', text: '58 is greater than 85' },
            { id: 'c', text: '58 is equal to 85' }
          ],
          answer: 'a',
          slips: {
            b: '85 has more tens. 8 tens is greater than 5 tens, so 58 is the smaller one.',
            c: 'Equal means the same number. 58 and 85 are different.'
          }
        },
        {
          prompt: 'Which number is smaller, 19 or 21?',
          choices: [
            { id: 'a', text: '19' },
            { id: 'b', text: '21' },
            { id: 'c', text: 'They are the same' }
          ],
          answer: 'a',
          slips: {
            b: '21 has 2 tens. 19 has only 1 ten, so 19 is smaller.',
            c: '19 and 21 are next to each other, but they are not the same number.'
          }
        },
        {
          prompt: 'Compare 40 and 40. Which sentence is true?',
          choices: [
            { id: 'a', text: '40 is less than 40' },
            { id: 'b', text: '40 is greater than 40' },
            { id: 'c', text: '40 is equal to 40' }
          ],
          answer: 'c',
          slips: {
            a: 'A number is not less than itself. Same tens and same ones means equal.',
            b: 'A number is not greater than itself. 40 and 40 match.'
          }
        },
        {
          prompt: 'Which number is greater, 67 or 76?',
          choices: [
            { id: 'a', text: '67' },
            { id: 'b', text: '76' },
            { id: 'c', text: 'They are the same' }
          ],
          answer: 'b',
          slips: {
            a: '67 has 6 tens. 76 has 7 tens, so 76 is greater.',
            c: 'The digits are swapped, so the tens are different. They are not equal.'
          }
        }
      ],
      challenge: [
        {
          prompt: 'Which sentence is true about 29 and 92?',
          choices: [
            { id: 'a', text: '29 is greater than 92' },
            { id: 'b', text: '29 is less than 92' },
            { id: 'c', text: '29 is equal to 92' }
          ],
          answer: 'b',
          slips: {
            a: 'Both numbers use 2 and 9, but 92 has 9 tens and 29 has 2 tens. 9 tens is more.',
            c: 'Swapping the digits makes a different number. 29 is not equal to 92.'
          }
        },
        {
          prompt: 'Which number is between 40 and 50?',
          choices: [
            { id: 'a', text: '39' },
            { id: 'b', text: '46' },
            { id: 'c', text: '51' }
          ],
          answer: 'b',
          slips: {
            a: '39 comes just before 40, so it is not between 40 and 50.',
            c: '51 comes just after 50, so it is past the numbers between 40 and 50.'
          }
        }
      ]
    },
    {
      id: 'ten-more-ten-less',
      title: '10 more, 10 less',
      line: 'Find 10 more or 10 less than a number without counting every step.',
      tutorial: {
        lead: 'Ten more adds one bundle of ten. Ten less takes one bundle away. You do not count every number in between.',
        steps: [
          { title: 'Find the tens digit', text: 'In 24, the tens digit is 2 and the ones digit is 4. The 2 stands for 2 tens, which is 20.' },
          { title: 'Change only the tens', text: 'For 10 more, add 1 to the tens digit. For 10 less, take 1 from the tens digit.' },
          { title: 'Leave the ones alone', text: 'The ones digit stays the same. 24, and 10 more than 24, and 10 less than 24, all end in 4.' },
          { title: 'Watch a whole ten', text: '10 more than 90 is 100. The tens have run out of a single digit, so the number gains a hundreds digit. 10 less than 30 is 20.' }
        ],
        idea: 'The ones digit stays the same. Only the tens digit changes by one.',
        formula: '10 more = the number + 10. 10 less = the number − 10.',
        example: {
          prompt: 'Find 10 more than 24, and 10 less than 24.',
          steps: [
            { title: '10 more', text: 'The tens digit goes from 2 to 3. The ones stay 4. 24 + 10 = 34.' },
            { title: '10 less', text: 'The tens digit goes from 2 to 1. The ones stay 4. 24 − 10 = 14.' }
          ]
        },
        picture: { type: 'shift', n: 24, caption: '10 less than 24 is 14. 10 more than 24 is 34. Every number ends in 4.' }
      },
      practice: [
        {
          prompt: 'What is 10 more than 24?',
          choices: [
            { id: 'a', text: '25' },
            { id: 'b', text: '34' },
            { id: 'c', text: '14' }
          ],
          answer: 'b',
          slips: {
            a: '25 is only 1 more than 24. Ten more changes the tens digit: 2 tens become 3 tens.',
            c: '14 is 10 less than 24, not 10 more.'
          }
        },
        {
          prompt: 'What is 10 less than 53?',
          choices: [
            { id: 'a', text: '43' },
            { id: 'b', text: '52' },
            { id: 'c', text: '63' }
          ],
          answer: 'a',
          slips: {
            b: '52 is only 1 less. Ten less takes away one ten, so 5 tens become 4 tens.',
            c: '63 is 10 more than 53. Ten less is a smaller number.'
          }
        },
        {
          prompt: 'What is 10 more than 70?',
          choices: [
            { id: 'a', text: '71' },
            { id: 'b', text: '80' },
            { id: 'c', text: '60' }
          ],
          answer: 'b',
          slips: {
            a: '71 is only 1 more, and the ones digit would change. 70 ends in 0, so 10 more still ends in 0.',
            c: '60 is 10 less than 70.'
          }
        },
        {
          prompt: 'What is 10 less than 30?',
          choices: [
            { id: 'a', text: '20' },
            { id: 'b', text: '29' },
            { id: 'c', text: '40' }
          ],
          answer: 'a',
          slips: {
            b: '29 is only 1 less than 30. Ten less is 20.',
            c: '40 is 10 more than 30.'
          }
        },
        {
          prompt: 'What is 10 more than 6?',
          choices: [
            { id: 'a', text: '7' },
            { id: 'b', text: '16' },
            { id: 'c', text: '60' }
          ],
          answer: 'b',
          slips: {
            a: '7 is only 1 more. Ten more than 6 is one ten and 6 ones.',
            c: '60 would be 6 tens. 6 is 6 ones, and adding one ten makes 16.'
          }
        }
      ],
      challenge: [
        {
          prompt: 'What is 10 more than 39?',
          choices: [
            { id: 'a', text: '40' },
            { id: 'b', text: '49' },
            { id: 'c', text: '29' }
          ],
          answer: 'b',
          slips: {
            a: '40 is only 1 more than 39. Ten more keeps the ones digit, and 39 ends in 9, so the answer ends in 9.',
            c: '29 is 10 less than 39. Ten more is a bigger number.'
          }
        },
        {
          prompt: 'A jar has 56 beads. Tom takes away one bundle of ten. How many beads are left?',
          choices: [
            { id: 'a', text: '46' },
            { id: 'b', text: '55' },
            { id: 'c', text: '66' }
          ],
          answer: 'a',
          slips: {
            b: '55 would be taking away one bead. A bundle of ten is 10 beads, so the tens digit changes.',
            c: '66 would be putting a bundle in, not taking one away.'
          }
        }
      ]
    }
  ];

  window.AP_COURSES = window.AP_COURSES || {};
  window.AP_COURSES.g1 = {
    id: 'g1',
    kicker: 'Maths · Grade 1',
    titleSuffix: 'Grade 1 Maths',
    listHref: 'maths.html',
    crumb: 'Grade 1 Maths',
    crumbTail: ' · Counting and place value',
    missing: 'Grade 1 counting and place value has five topics. Pick one from the list.',
    backLabel: 'See Grade 1 topics',
    topics: TOPICS
  };
})();
