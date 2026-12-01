#include <iostream>
using namespace std;

int main()
{
    char odpowiedz;
    cout << "Czy wchodzisz do lochu? (t/n): ";
    cin >> odpowiedz;

    if (odpowiedz == "t")
    {
        cout << "Wchodzisz w ciemność..." << endl;
    }
    else
    {
        cout << "Zostajesz w karczmie." << endl;
    }
    return 0;
}
