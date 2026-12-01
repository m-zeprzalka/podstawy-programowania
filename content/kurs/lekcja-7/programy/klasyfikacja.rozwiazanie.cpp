#include <iostream>
#include <string>
#include <cctype>
using namespace std;

int main()
{
    char znak;
    cin >> znak;

    if (isdigit(znak))
    {
        cout << "Cyfra" << endl;
    }
    else if (isupper(znak))
    {
        cout << "Wielka litera" << endl;
    }
    else if (islower(znak))
    {
        cout << "Mała litera" << endl;
    }
    else
    {
        cout << "Inny znak" << endl;
    }
    return 0;
}
