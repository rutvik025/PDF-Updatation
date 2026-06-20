import os
import sys

def main():
    if len(sys.argv) < 3:
        print("Error: Missing arguments. Usage: python converter.py <input_docx_path> <output_pdf_path>")
        sys.exit(1)

    input_path = os.path.abspath(sys.argv[1])
    output_path = os.path.abspath(sys.argv[2])

    if not os.path.exists(input_path):
        print(f"Error: Input file does not exist at {input_path}")
        sys.exit(1)

    print(f"Converting DOCX: {input_path}")
    print(f"To PDF: {output_path}")

    # Ensure output directory exists
    output_dir = os.path.dirname(output_path)
    if output_dir and not os.path.exists(output_dir):
        os.makedirs(output_dir)

    try:
        from docx2pdf import convert
        convert(input_path, output_path)
        print("CONVERSION_SUCCESS")
        sys.exit(0)
    except ImportError:
        print("Error: The 'docx2pdf' library is not installed in Python.")
        print("Please install it by running: pip install docx2pdf")
        sys.exit(2)
    except Exception as e:
        print(f"Conversion failed with error: {str(e)}")
        print("Note: docx2pdf requires Microsoft Word to be installed and accessible on Windows.")
        sys.exit(3)

if __name__ == "__main__":
    main()
