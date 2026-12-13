/* Grade 9 Biology: animal, plant, bacteria and fungus cells, then cell division.
   Five topics, 25 practice questions and 10 challenges. A challenge stays on
   the same topic. */
(function () {
  'use strict';

  var TOPICS = [
    {
      id: 'animal-cell',
      title: 'Animal cell',
      line: 'A cell with a nucleus, and no cell wall or chloroplasts.',
      tutorial: {
        lead: 'Name an animal cell by checking each part in order, including the parts it does not have.',
        steps: [
          { title: 'Start at the outside', text: 'The outer layer is a thin cell membrane. It controls what enters and leaves. There is no cell wall around it.' },
          { title: 'Look inside the membrane', text: 'The inside is cytoplasm, the jelly where the cell’s work happens.' },
          { title: 'Find the nucleus', text: 'The nucleus holds the DNA. The DNA controls what the cell does.' },
          { title: 'Find the mitochondria', text: 'Mitochondria release energy from food. An animal cell gets its energy this way, not from sunlight.' },
          { title: 'Find the ribosomes', text: 'Ribosomes build proteins. In an animal cell they lie in the cytoplasm.' },
          { title: 'Check what is missing', text: 'No cell wall. No chloroplasts. Without chloroplasts, an animal cell cannot photosynthesise.' }
        ],
        idea: 'An animal cell has a nucleus, and no cell wall or chloroplasts.',
        example: {
          prompt: 'A cheek cell from the inside of the mouth.',
          steps: [
            { title: 'What you find', text: 'A cell membrane, cytoplasm, a nucleus, mitochondria and ribosomes.' },
            { title: 'What you do not find', text: 'No cell wall and no chloroplasts.' },
            { title: 'What that means', text: 'It is an animal cell. It gets energy from food in its mitochondria.' }
          ]
        },
        picture: { type: 'cell', kind: 'animal', caption: 'An animal cell: a thin membrane, cytoplasm, a nucleus, mitochondria and ribosomes. No cell wall and no chloroplasts.' }
      },
      practice: [
        {
          prompt: 'Which part controls what enters and leaves an animal cell?',
          choices: [
            { id: 'a', text: 'Cell membrane' },
            { id: 'b', text: 'Cell wall' },
            { id: 'c', text: 'Chloroplast' }
          ],
          answer: 'a',
          slips: {
            b: 'An animal cell has no cell wall. The thin outer layer is the cell membrane.',
            c: 'Animal cells have no chloroplasts. The membrane is the part that controls entry and exit.'
          }
        },
        {
          prompt: 'Where is the DNA in an animal cell?',
          choices: [
            { id: 'a', text: 'In the nucleus' },
            { id: 'b', text: 'In a cell wall' },
            { id: 'c', text: 'In a chloroplast' }
          ],
          answer: 'a',
          slips: {
            b: 'Animal cells do not have a cell wall, and DNA is not stored there anyway.',
            c: 'Animal cells have no chloroplasts. Their DNA is in the nucleus.'
          }
        },
        {
          prompt: 'Which part releases energy from food?',
          choices: [
            { id: 'a', text: 'Mitochondria' },
            { id: 'b', text: 'Ribosomes' },
            { id: 'c', text: 'Cell membrane' }
          ],
          answer: 'a',
          slips: {
            b: 'Ribosomes build proteins. Mitochondria release energy from food.',
            c: 'The membrane controls what passes through. It does not release the cell’s energy.'
          }
        },
        {
          prompt: 'Which of these is missing from an animal cell?',
          choices: [
            { id: 'a', text: 'Chloroplast' },
            { id: 'b', text: 'Nucleus' },
            { id: 'c', text: 'Cytoplasm' }
          ],
          answer: 'a',
          slips: {
            b: 'An animal cell does have a nucleus. That is where its DNA is kept.',
            c: 'Cytoplasm fills the cell. The missing parts are the chloroplast and the cell wall.'
          }
        },
        {
          prompt: 'What do ribosomes do in an animal cell?',
          choices: [
            { id: 'a', text: 'Build proteins' },
            { id: 'b', text: 'Turn light into food' },
            { id: 'c', text: 'Form a rigid outer wall' }
          ],
          answer: 'a',
          slips: {
            b: 'Turning light into food is photosynthesis, and animal cells cannot do it.',
            c: 'Animal cells have no rigid wall. Ribosomes build proteins.'
          }
        }
      ],
      challenge: [
        {
          prompt: 'A cell has a nucleus and mitochondria, but no cell wall and no chloroplasts. What kind of cell is it?',
          choices: [
            { id: 'a', text: 'Animal cell' },
            { id: 'b', text: 'Plant cell' },
            { id: 'c', text: 'Bacterium' }
          ],
          answer: 'a',
          slips: {
            b: 'A plant cell has a cell wall, and a photosynthesising plant cell has chloroplasts.',
            c: 'A bacterium has no nucleus. This cell has a nucleus, so it is not a bacterium.'
          }
        },
        {
          prompt: 'Why can an animal cell not photosynthesise?',
          choices: [
            { id: 'a', text: 'It has no chloroplasts' },
            { id: 'b', text: 'It has no nucleus' },
            { id: 'c', text: 'It has no cell membrane' }
          ],
          answer: 'a',
          slips: {
            b: 'An animal cell does have a nucleus. Photosynthesis needs chloroplasts, which it lacks.',
            c: 'An animal cell does have a cell membrane. The missing part for photosynthesis is the chloroplast.'
          }
        }
      ]
    },
    {
      id: 'plant-cell',
      title: 'Plant cell',
      line: 'A cell with a cellulose wall, and often chloroplasts and a large vacuole.',
      tutorial: {
        lead: 'A plant cell has the working parts of an animal cell, plus a wall. Chloroplasts are only in the cells that photosynthesise.',
        steps: [
          { title: 'Keep the shared parts', text: 'A plant cell has a cell membrane, cytoplasm, a nucleus, mitochondria and ribosomes.' },
          { title: 'Add the cell wall', text: 'Outside the membrane is a tough cellulose cell wall. It holds the cell’s shape. A cellulose wall is the clearest sign of a plant cell.' },
          { title: 'Find the large vacuole', text: 'Most plant cells have one large permanent vacuole, filled with cell sap. The sap presses on the wall and keeps the cell firm.' },
          { title: 'Look for chloroplasts where there is light', text: 'A leaf cell has chloroplasts. Photosynthesis happens inside them: the cell makes food using light.' },
          { title: 'A root cell is still a plant cell', text: 'A root cell is underground, so it usually has no chloroplasts and does not photosynthesise. It still has a cellulose wall and a nucleus, so it is a plant cell.' }
        ],
        idea: 'A plant cell has a cellulose cell wall. Photosynthesis happens only in cells that have chloroplasts.',
        example: {
          prompt: 'Compare a leaf cell and a root cell.',
          steps: [
            { title: 'Leaf cell', text: 'Cellulose wall, nucleus, large vacuole and chloroplasts. It can photosynthesise.' },
            { title: 'Root cell', text: 'Cellulose wall and nucleus, usually no chloroplasts. It cannot photosynthesise.' },
            { title: 'Both', text: 'Both are plant cells, because both have a cellulose cell wall.' }
          ]
        },
        picture: { type: 'cell', kind: 'plant', caption: 'A plant cell: a thick cellulose wall, a large vacuole and chloroplasts, plus a nucleus.' }
      },
      practice: [
        {
          prompt: 'What is the plant cell wall made of?',
          choices: [
            { id: 'a', text: 'Cellulose' },
            { id: 'b', text: 'Chitin' },
            { id: 'c', text: 'Protein only' }
          ],
          answer: 'a',
          slips: {
            b: 'Chitin is the wall of a fungus cell. A plant cell wall is cellulose.',
            c: 'The rigid plant wall is cellulose, outside the cell membrane.'
          }
        },
        {
          prompt: 'Where does photosynthesis happen in a plant cell?',
          choices: [
            { id: 'a', text: 'In the chloroplasts' },
            { id: 'b', text: 'In the nucleus' },
            { id: 'c', text: 'In the mitochondria' }
          ],
          answer: 'a',
          slips: {
            b: 'The nucleus holds DNA. It does not carry out photosynthesis.',
            c: 'Mitochondria release energy from food. Chloroplasts are where light is used to make food.'
          }
        },
        {
          prompt: 'Which part stores cell sap and helps keep a plant cell firm?',
          choices: [
            { id: 'a', text: 'Large vacuole' },
            { id: 'b', text: 'Ribosome' },
            { id: 'c', text: 'Nucleus' }
          ],
          answer: 'a',
          slips: {
            b: 'Ribosomes build proteins. The large vacuole holds cell sap.',
            c: 'The nucleus holds DNA. Firmness from stored sap comes from the large vacuole.'
          }
        },
        {
          prompt: 'Which part sits outside the cell membrane and keeps the plant cell’s shape?',
          choices: [
            { id: 'a', text: 'Cell wall' },
            { id: 'b', text: 'Cytoplasm' },
            { id: 'c', text: 'Mitochondrion' }
          ],
          answer: 'a',
          slips: {
            b: 'Cytoplasm is the jelly inside the cell, not the rigid outside layer.',
            c: 'Mitochondria release energy. The cellulose wall is what holds the shape.'
          }
        },
        {
          prompt: 'A root cell has a nucleus and a cellulose cell wall, but no chloroplasts. What is it?',
          choices: [
            { id: 'a', text: 'A plant cell' },
            { id: 'b', text: 'An animal cell' },
            { id: 'c', text: 'A bacterium' }
          ],
          answer: 'a',
          slips: {
            b: 'An animal cell has no cellulose cell wall.',
            c: 'A bacterium has no nucleus. This cell has a nucleus and a cellulose wall, so it is a plant cell that is not photosynthesising.'
          }
        }
      ],
      challenge: [
        {
          prompt: 'A leaf cell and a root cell are both plant cells. Which one can photosynthesise?',
          choices: [
            { id: 'a', text: 'The leaf cell' },
            { id: 'b', text: 'The root cell' },
            { id: 'c', text: 'Both, because both are plant cells' }
          ],
          answer: 'a',
          slips: {
            b: 'A root is underground and its cells usually have no chloroplasts, so they cannot photosynthesise.',
            c: 'Being a plant cell is not enough. Photosynthesis needs chloroplasts, which the leaf cell has and the root cell usually lacks.'
          }
        },
        {
          prompt: 'Someone says, “This cell has a nucleus and a cell wall, so it must photosynthesise.” What is wrong with that?',
          choices: [
            { id: 'a', text: 'A cell wall does not mean the cell has chloroplasts' },
            { id: 'b', text: 'Only animal cells photosynthesise' },
            { id: 'c', text: 'A nucleus blocks photosynthesis' }
          ],
          answer: 'a',
          slips: {
            b: 'Animal cells do not photosynthesise. They have no chloroplasts.',
            c: 'Plant cells that photosynthesise still have a nucleus. The part that does the job is the chloroplast.'
          }
        }
      ]
    },
    {
      id: 'bacteria-cell',
      title: 'Bacteria cell',
      line: 'A single cell with no nucleus. Its DNA is loose in the cytoplasm.',
      tutorial: {
        lead: 'A bacterium is a single small cell. The first thing to check is where the DNA is.',
        steps: [
          { title: 'Look for a nucleus', text: 'There is none. Animal, plant and fungus cells have a nucleus. A bacterium does not.' },
          { title: 'Find the DNA', text: 'The DNA lies loose in the cytoplasm. It is not held inside a membrane.' },
          { title: 'Name the parts that are there', text: 'A cell wall, a cell membrane, cytoplasm and ribosomes.' },
          { title: 'Name the parts that are not there', text: 'No mitochondria. No chloroplasts. No nucleus.' },
          { title: 'Check for a plasmid', text: 'Some bacteria also have a plasmid, a small extra loop of DNA, as well as the main DNA.' }
        ],
        idea: 'A bacterium has no nucleus. Its DNA floats in the cytoplasm.',
        example: {
          prompt: 'You are shown a cell and asked if it is a bacterium.',
          steps: [
            { title: 'If you see a nucleus', text: 'It is not a bacterium.' },
            { title: 'If the DNA is loose', text: 'Look next for ribosomes, a membrane and a cell wall, and check that mitochondria and chloroplasts are absent.' },
            { title: 'Decision', text: 'Loose DNA, ribosomes, no nucleus and no mitochondria: it is a bacterium.' }
          ]
        },
        picture: { type: 'cell', kind: 'bacteria', caption: 'A bacterium: a wall, a membrane and loose DNA in the cytoplasm. There is no nucleus.' }
      },
      practice: [
        {
          prompt: 'Where is the DNA in a bacterium?',
          choices: [
            { id: 'a', text: 'Loose in the cytoplasm' },
            { id: 'b', text: 'Inside a nucleus' },
            { id: 'c', text: 'Inside a chloroplast' }
          ],
          answer: 'a',
          slips: {
            b: 'Bacteria have no nucleus. The DNA is not enclosed in one.',
            c: 'Bacteria have no chloroplasts. The DNA lies in the cytoplasm.'
          }
        },
        {
          prompt: 'Which structure is missing from a bacterium?',
          choices: [
            { id: 'a', text: 'Nucleus' },
            { id: 'b', text: 'Cell membrane' },
            { id: 'c', text: 'Ribosomes' }
          ],
          answer: 'a',
          slips: {
            b: 'A bacterium does have a cell membrane, inside its cell wall.',
            c: 'Bacteria have ribosomes, which is how they build proteins. They do not have a nucleus.'
          }
        },
        {
          prompt: 'Which of these do bacteria have?',
          choices: [
            { id: 'a', text: 'Ribosomes' },
            { id: 'b', text: 'Mitochondria' },
            { id: 'c', text: 'Chloroplasts' }
          ],
          answer: 'a',
          slips: {
            b: 'Mitochondria are found in cells with a nucleus, not in bacteria.',
            c: 'Bacteria have no chloroplasts. They do have ribosomes.'
          }
        },
        {
          prompt: 'What is a plasmid?',
          choices: [
            { id: 'a', text: 'A small extra loop of DNA' },
            { id: 'b', text: 'A cellulose wall' },
            { id: 'c', text: 'A chloroplast' }
          ],
          answer: 'a',
          slips: {
            b: 'Cellulose is the plant cell wall. A plasmid is DNA.',
            c: 'Bacteria have no chloroplasts. A plasmid is a small loop of extra DNA.'
          }
        },
        {
          prompt: 'Compared with an animal cell, a bacterium is usually smaller and has no what?',
          choices: [
            { id: 'a', text: 'Nucleus' },
            { id: 'b', text: 'Cell membrane' },
            { id: 'c', text: 'Cytoplasm' }
          ],
          answer: 'a',
          slips: {
            b: 'Both have a cell membrane. The bacterium is the one without a nucleus.',
            c: 'Both have cytoplasm. The clear difference is the missing nucleus.'
          }
        }
      ],
      challenge: [
        {
          prompt: 'A cell has a cell wall and ribosomes, but no nucleus and no mitochondria. What is it?',
          choices: [
            { id: 'a', text: 'A bacterium' },
            { id: 'b', text: 'A plant cell' },
            { id: 'c', text: 'An animal cell' }
          ],
          answer: 'a',
          slips: {
            b: 'A plant cell has a nucleus and mitochondria, as well as its cell wall.',
            c: 'An animal cell has a nucleus and mitochondria, and it has no cell wall.'
          }
        },
        {
          prompt: 'A bacterium has a cell wall. Why is it still not a plant cell?',
          choices: [
            { id: 'a', text: 'It has no nucleus and no chloroplasts' },
            { id: 'b', text: 'It is much larger than a plant cell' },
            { id: 'c', text: 'It keeps its DNA in a nucleus' }
          ],
          answer: 'a',
          slips: {
            b: 'A bacterium is smaller than a plant cell, not larger.',
            c: 'A bacterium does not keep its DNA in a nucleus. That missing nucleus, and the lack of chloroplasts, is why it is not a plant cell.'
          }
        }
      ]
    },
    {
      id: 'fungus-cell',
      title: 'Fungus cell',
      line: 'A cell with a nucleus and a chitin wall, and no chloroplasts.',
      tutorial: {
        lead: 'A fungus cell has a nucleus, so it is not a bacterium. The wall and the way it feeds show it is not a plant cell or an animal cell.',
        steps: [
          { title: 'Find the nucleus', text: 'It is there. That rules out a bacterium.' },
          { title: 'Name the shared working parts', text: 'Cytoplasm, a cell membrane, mitochondria and ribosomes.' },
          { title: 'Check the wall', text: 'There is a cell wall, and it is made of chitin, not cellulose. A cellulose wall would mean a plant cell. No wall would mean an animal cell.' },
          { title: 'Check for chloroplasts', text: 'There are none, so a fungus cell cannot photosynthesise.' },
          { title: 'See how it feeds', text: 'It releases enzymes onto its food. The enzymes digest the food outside the cell, and the cell absorbs the nutrients.' },
          { title: 'One cell or many', text: 'Yeast is a single fungus cell. A mould is many fungus cells joined in threads.' }
        ],
        idea: 'A fungus cell has a nucleus and a chitin cell wall. It cannot make food from light.',
        example: {
          prompt: 'A yeast cell.',
          steps: [
            { title: 'Nucleus', text: 'It has one, so it is not a bacterium.' },
            { title: 'Wall', text: 'The wall is chitin, not cellulose, so it is not a plant cell.' },
            { title: 'Food', text: 'No chloroplasts. It absorbs food. It is a fungus cell.' }
          ]
        },
        picture: { type: 'cell', kind: 'fungus', caption: 'A fungus cell: a thick chitin wall and a nucleus. There are no chloroplasts.' }
      },
      practice: [
        {
          prompt: 'What is the fungus cell wall made of?',
          choices: [
            { id: 'a', text: 'Chitin' },
            { id: 'b', text: 'Cellulose' },
            { id: 'c', text: 'It has no cell wall' }
          ],
          answer: 'a',
          slips: {
            b: 'Cellulose is the plant cell wall. A fungus wall is chitin.',
            c: 'A fungus cell does have a wall. It is made of chitin.'
          }
        },
        {
          prompt: 'Does a fungus cell have a nucleus?',
          choices: [
            { id: 'a', text: 'Yes' },
            { id: 'b', text: 'No' },
            { id: 'c', text: 'Only if it is a bacterium' }
          ],
          answer: 'a',
          slips: {
            b: 'Fungi keep their DNA in a nucleus. Bacteria are the cells in this set with no nucleus.',
            c: 'A bacterium has no nucleus. A fungus cell does have one.'
          }
        },
        {
          prompt: 'How does a fungus cell get its food?',
          choices: [
            { id: 'a', text: 'It absorbs digested food' },
            { id: 'b', text: 'It photosynthesises' },
            { id: 'c', text: 'Its chloroplasts make sugar' }
          ],
          answer: 'a',
          slips: {
            b: 'Photosynthesis needs chloroplasts. Fungus cells do not have them.',
            c: 'A fungus cell has no chloroplasts. It absorbs food from outside.'
          }
        },
        {
          prompt: 'Which part is missing from a fungus cell?',
          choices: [
            { id: 'a', text: 'Chloroplast' },
            { id: 'b', text: 'Nucleus' },
            { id: 'c', text: 'Mitochondria' }
          ],
          answer: 'a',
          slips: {
            b: 'A fungus cell does have a nucleus.',
            c: 'A fungus cell has mitochondria, because it releases energy from food. It has no chloroplasts.'
          }
        },
        {
          prompt: 'What is yeast?',
          choices: [
            { id: 'a', text: 'A single fungus cell' },
            { id: 'b', text: 'A bacterium' },
            { id: 'c', text: 'An animal cell' }
          ],
          answer: 'a',
          slips: {
            b: 'Yeast has a nucleus, so it is not a bacterium.',
            c: 'An animal cell has no chitin cell wall. Yeast is a fungus.'
          }
        }
      ],
      challenge: [
        {
          prompt: 'A cell has a nucleus and a chitin cell wall, and no chloroplasts. What is it?',
          choices: [
            { id: 'a', text: 'A fungus cell' },
            { id: 'b', text: 'A plant cell' },
            { id: 'c', text: 'A bacterium' }
          ],
          answer: 'a',
          slips: {
            b: 'A plant cell wall is cellulose, not chitin. A photosynthesising plant cell also has chloroplasts.',
            c: 'A bacterium has no nucleus. This cell has one, and its wall is chitin.'
          }
        },
        {
          prompt: 'A student says fungi are plants because they have cell walls and do not walk. What is the better distinction?',
          choices: [
            { id: 'a', text: 'A fungus wall is chitin, and the cell has no chloroplasts' },
            { id: 'b', text: 'A fungus cell has no nucleus' },
            { id: 'c', text: 'A fungus cell has no cell membrane' }
          ],
          answer: 'a',
          slips: {
            b: 'A fungus cell does have a nucleus. That is one reason it is not a bacterium.',
            c: 'A fungus cell does have a cell membrane, inside the chitin wall.'
          }
        }
      ]
    },
    {
      id: 'cell-division',
      title: 'Cell division',
      line: 'One cell copies its DNA, then splits into two cells with the same chromosomes.',
      tutorial: {
        lead: 'Cells divide so a body can grow, repair itself and replace worn-out cells. In a cell with a nucleus, this division is mitosis.',
        steps: [
          { title: 'Copy the DNA', text: 'The cell copies every chromosome first, so there are two full sets. The cell does not split until that copy is made.' },
          { title: 'Separate the copies', text: 'The two sets are pulled apart, one full set to each end of the cell.' },
          { title: 'Split the cell', text: 'The cell divides into two. Each new cell gets one full set of chromosomes, the same as the parent cell. The chromosomes are not halved.' },
          { title: 'An animal cell pinches', text: 'The membrane pinches in at the middle until the cell becomes two cells.' },
          { title: 'A plant cell builds a wall', text: 'A plant cell has a cell wall, so it cannot pinch in half. It builds a new cell wall between the two new cells.' }
        ],
        idea: 'The DNA is copied before the split, so the two new cells match the parent cell.',
        example: {
          prompt: 'A skin cell divides to help close a cut.',
          steps: [
            { title: 'Copy', text: 'The skin cell copies its DNA.' },
            { title: 'Separate and split', text: 'The copies move apart and the cell pinches into two.' },
            { title: 'Result', text: 'Both new cells are skin cells with the same chromosomes as the original cell.' }
          ]
        },
        picture: { type: 'mitosis', caption: 'Mitosis: the DNA is copied, then the copies separate. An animal cell pinches in two. A plant cell builds a new wall instead.' }
      },
      practice: [
        {
          prompt: 'What is the result of mitosis?',
          choices: [
            { id: 'a', text: 'Two cells with the same chromosomes as the parent' },
            { id: 'b', text: 'Two cells with half the chromosomes' },
            { id: 'c', text: 'One cell that is simply larger' }
          ],
          answer: 'a',
          slips: {
            b: 'The DNA is copied first, so each new cell gets a full set, not half.',
            c: 'The parent cell splits. It becomes two cells, not one bigger cell.'
          }
        },
        {
          prompt: 'What must happen before the cell splits?',
          choices: [
            { id: 'a', text: 'The DNA is copied' },
            { id: 'b', text: 'The nucleus is thrown away' },
            { id: 'c', text: 'The cell gains chloroplasts' }
          ],
          answer: 'a',
          slips: {
            b: 'The nucleus’s chromosomes are copied and shared out. They are not discarded.',
            c: 'Chloroplasts are not part of cell division. The essential first step is copying the DNA.'
          }
        },
        {
          prompt: 'Why do organisms divide cells?',
          choices: [
            { id: 'a', text: 'For growth and repair' },
            { id: 'b', text: 'So every cell can photosynthesise' },
            { id: 'c', text: 'To remove the nucleus' }
          ],
          answer: 'a',
          slips: {
            b: 'Cell division does not give a cell chloroplasts.',
            c: 'The new cells keep a nucleus with a full set of chromosomes.'
          }
        },
        {
          prompt: 'An animal cell pinches in two. What does a plant cell build between the two new cells?',
          choices: [
            { id: 'a', text: 'A new cell wall' },
            { id: 'b', text: 'A flagellum' },
            { id: 'c', text: 'A plasmid' }
          ],
          answer: 'a',
          slips: {
            b: 'A flagellum is not how a plant cell finishes dividing. A new cell wall forms between the two cells.',
            c: 'A plasmid is extra DNA in some bacteria. The plant cell builds a new wall.'
          }
        },
        {
          prompt: 'The two new cells are daughter cells. Their chromosomes match which cell?',
          choices: [
            { id: 'a', text: 'The parent cell' },
            { id: 'b', text: 'A bacterium' },
            { id: 'c', text: 'A different species' }
          ],
          answer: 'a',
          slips: {
            b: 'This division copies the parent cell’s own chromosomes. It does not turn the cell into a bacterium.',
            c: 'The chromosomes stay the same as the parent cell’s. They do not switch to another species.'
          }
        }
      ],
      challenge: [
        {
          prompt: 'A skin cell divides to repair a cut. The new cells are skin cells with the same DNA. Which step makes that possible?',
          choices: [
            { id: 'a', text: 'The DNA was copied before the cell split' },
            { id: 'b', text: 'The cell lost its nucleus' },
            { id: 'c', text: 'The cell gained chloroplasts' }
          ],
          answer: 'a',
          slips: {
            b: 'Losing the nucleus would leave the new cells without a full set of DNA.',
            c: 'Chloroplasts do not copy the skin cell’s DNA. The copy is made before the split.'
          }
        },
        {
          prompt: 'A plant cell has just divided. A new wall separates two cells, and each nucleus has a full set of chromosomes. What went right?',
          choices: [
            { id: 'a', text: 'The chromosomes were copied and separated, then a wall formed' },
            { id: 'b', text: 'The cell became a bacterium' },
            { id: 'c', text: 'Only one cell kept the DNA' }
          ],
          answer: 'a',
          slips: {
            b: 'A bacterium has no nucleus. These cells each have a nucleus, and a new plant wall between them.',
            c: 'If only one cell kept the DNA, the other nucleus would not have a full set. Both do, because the chromosomes were copied first.'
          }
        }
      ]
    }
  ];

  window.AP_COURSES = window.AP_COURSES || {};
  window.AP_COURSES.g9bio = {
    id: 'g9bio',
    kicker: 'Biology · Grade 9',
    titleSuffix: 'Grade 9 Biology',
    listHref: 'grade-9-biology.html',
    crumb: 'Grade 9 Biology',
    crumbTail: ' · Cells',
    missing: 'Grade 9 Biology here is the cell topics only. Pick one from the list.',
    backLabel: 'See the Biology topics',
    topics: TOPICS
  };
})();
