#include<iostream>
#include<string>
#include<fstream>
using namespace std;

int main(){

    string name;
    int age, rollno;

    ofstream fout("student.txt");

    if (fout.is_open()){
        cout<<
        getline(cin, name);

        cout 
        cin

        cout 
        cin

        fout<<"Student details"<<endl;
        fout<<
        fout<<
        fout<<

        fout.close();

        cout<<"Data written sucessfully";

    }
    else{
        cout<<"error! file cannot open for writing"<<endl;
        return 1;
    }

    ifstream fin("student.txt");

    if(fin.is_open()){
        string line;

        cout<<"student details"<<endl;

        while(getline(fin, line)){
            cout<<line<<endl;
        }

        fin.close();
    }
    else{
        cout<<"error! file cannot open for writing"<<endl;
        return 1;
    }
    return 0;
}