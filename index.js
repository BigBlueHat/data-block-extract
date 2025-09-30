#!/usr/bin/env node

import fs from 'node:fs';
import { URL } from 'node:url';

import axios from 'axios';
import { load } from 'cheerio';
import yargs from 'yargs';
import { hideBin } from 'yargs/helpers';

const withinComments = new RegExp(/(\s*<!--\s*)([\s\S]*?)(\s*-->\s*)/gm);

function extractDatablocks(markup) {
  const $ = load(markup);
  const datablocks = $('script[type^="application/ld+json"]');
  if (datablocks.length > 0) {
    datablocks.each((idx, script_el) => {
      //console.log(el.attribs.type);
      $(script_el).contents().each((idx, el) => {
        console.log(el.data.replace(withinComments, '$2'), "\n");
      });
    });
  } else {
    console.info('No datablocks found.');
  }
}

yargs()
  .scriptName('data-block-extract')
  .usage('Usage: $0 <url|path>')
  .command('$0 <url|path>', 'extract datablock(s) from URL or file path',
    () => {},
    (argv) => {
      try {
        const url = new URL(argv.url);
        axios
          .get(argv.url, {
            headers: {
              'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:105.0) Gecko/20100101 Firefox/105.0'
            }
          })
          .then((res) => {
            // TODO: confirm 200, etc
            extractDatablocks(res.data);
          })
          .catch(console.error);
      } catch (err) {
        if (err.type === URL.ERR_INVALID_URL) {
          // we probably have a file path...let's check
          const file = fs.readFileSync(argv.path);
          extractDatablocks(file.toString());
        }
      }
    }
  )
  .help()
  .parse(hideBin(process.argv));

/**
 * TODO: avoid these mime types at all costs
 * https://www.w3.org/TR/html5/semantics-scripting.html#javascript-mime-type
 **/
