#include <iostream>
using namespace std;

int main()
{
    char odpowiedz;
    cout << "Czy wchodzisz do lochu? (t/n): ";
    cin >> odpowiedz;

    // Znak w pojedynczym cudzysłowie: 't'. "t" to napis.
    if (odpowiedz == 't')
    {
        cout << "Wchodzisz w ciemność..." << endl;
    }
    else
    {
        cout << "Zostajesz w karczmie." << endl;
    }
    return 0;
}
