#!/bin/sh
# Build the student PDF (week-NN.pdf) and the solutions PDF (week-NN_solutions.pdf)
# into pdfs/, without changing main.tex. A \PassOptionsToPackage{printsolution}{lesson}
# line in main.tex (the Overleaf switch) is ignored for the student PDF, and delete all other build files afterwards.
# Run inside a sheet folder named week-NN-topic; anywhere else the files are called
# main.pdf / main_solutions.pdf.
set -e
NAME=$(basename "$PWD" | sed -n 's/^\(week-[0-9][0-9]\)-.*/\1/p')
NAME=${NAME:-main}

cleanup() {
  for n in "$NAME" "${NAME}_solutions"; do
    rm -f "$n".aux "$n".bcf "$n".fdb_latexmk "$n".fls "$n".log "$n".out "$n".run.xml \
          "$n".toc "$n".bbl "$n".blg "$n".synctex.gz
    rm -rf "_minted-$n"
  done
  rm -f _student_main.tex
}
trap cleanup EXIT

# student version: main.tex without the Overleaf switch, so solutions can never leak in
sed '/^[[:space:]]*\\PassOptionsToPackage{printsolution}{lesson}/d' main.tex > _student_main.tex
latexmk -pdf -jobname="$NAME" _student_main.tex </dev/null
latexmk -pdf -jobname="${NAME}_solutions" \
  -pdflatex="pdflatex -shell-escape -interaction=nonstopmode %O '\\PassOptionsToPackage{printsolution}{lesson}\\input{%S}'" \
  main.tex </dev/null

mkdir -p pdfs
mv "$NAME.pdf" "${NAME}_solutions.pdf" pdfs/
echo "Built pdfs/$NAME.pdf and pdfs/${NAME}_solutions.pdf"
